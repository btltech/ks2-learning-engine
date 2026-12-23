import { AVAILABLE_BADGES } from '../data/badges';
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { UserProfile, Badge, Difficulty, QuizSession, WeeklyProgress } from '../types';
import { leaderboardService } from '../services/leaderboardService';
import { firebaseAuthService } from '../services/firebaseAuthService';
import { hasRole } from '../utils/roles';
import { LEADERBOARD_ENABLED } from '../utils/features';
import { switchDeviceChild } from '../utils/childDeviceData';
import {
  createProgressBase,
  hasUnsavedQuizzes,
  loadProgressBase,
  mergeProgress,
  storeProgressBase,
  type ProgressBase,
} from '../utils/progressSync';

interface UserContextType {
  user: UserProfile | null;
  authReady: boolean;
  logout: () => Promise<void>;
  setUser: (user: UserProfile) => void;
  updateAge: (age: number) => void;
  addPoints: (amount: number) => void;
  /** Record points the server has already added, so the next save does not add them twice. */
  markPointsSaved: (amount: number) => void;
  updateMastery: (subject: string, topic: string, score: number) => void;
  checkStreak: () => void;
  recordQuizSession: (session: QuizSession) => void;
  addTimeSpent: (subject: string, minutes: number) => void;
  updateWeeklyProgress: () => WeeklyProgress | null;
  getPerformanceTrends: (subject?: string) => { avgScore: number; trend: 'improving' | 'stable' | 'declining' };
  suggestNextDifficulty: (subject: string, topic: string) => Difficulty;
  settings: {
    aiFallbackEnabled: boolean;
    adaptiveChallengeEnabled: boolean;
  };
  updateSettings: (settings: Partial<{ aiFallbackEnabled: boolean; adaptiveChallengeEnabled: boolean }>) => void;
  // Multi-child support
  selectedChildId: string | null;
  currentChild: UserProfile | null;
  linkedChildren: UserProfile[];
  selectChild: (childId: string) => void;
  refreshLinkedChildren: () => Promise<void>;
  // Badge notification callback for external toast handling
  pendingBadgeNotification: string | null;
  clearBadgeNotification: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  // authReady: true once Firebase Auth has resolved its initial state (so we never flash
  // a stale localStorage user if the Firebase token has actually expired).
  const [authReady, setAuthReady] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [linkedChildren, setLinkedChildren] = useState<UserProfile[]>([]);
  const [pendingBadgeNotification, setPendingBadgeNotification] = useState<string | null>(null);
  const [settings, setSettings] = useState({
    aiFallbackEnabled: true,
    adaptiveChallengeEnabled: true,
  });
  
  const clearBadgeNotification = () => setPendingBadgeNotification(null);

  // Migrate legacy user data to include new fields
  const migrateUserData = (user: any): UserProfile => {
    const migrated = {
      ...user,
      badges: user.badges || [],
      timeSpentLearning: user.timeSpentLearning || {},
      quizHistory: user.quizHistory || [],
      preferredDifficulty: user.preferredDifficulty || Difficulty.Medium,
      weeklyGoal: user.weeklyGoal || 180,
      weeklyProgress: user.weeklyProgress || {
        week: new Date().toISOString().split('T')[0],
        minutesLearned: 0,
        quizzesTaken: 0,
        averageScore: 0,
        goalMet: false
      }
    };

    // Ensure parent code exists for parents
    // Parent codes are generated/managed server-side to guarantee uniqueness.

    return migrated;
  };

  // What the server held at the last sync. Null until a learner's saved profile
  // has been read on this device. See utils/progressSync.
  const progressBaseRef = useRef<ProgressBase | null>(null);
  const userRef = useRef<UserProfile | null>(null);
  userRef.current = user;
  const savingRef = useRef(false);
  const refreshingRef = useRef(false);

  const setProgressBase = (base: ProgressBase | null) => {
    progressBaseRef.current = base;
    storeProgressBase(base);
  };

  // Bring in progress made on other devices, keeping anything new on this one.
  const refreshProgress = useCallback(async (userId: string): Promise<void> => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    const base = progressBaseRef.current;
    try {
      const saved = await firebaseAuthService.fetchOwnProfile(userId);
      // A save that started or finished meanwhile already merged the server copy.
      if (!saved || savingRef.current || progressBaseRef.current !== base || userRef.current?.id !== userId) return;
      const server = migrateUserData(saved);
      setUser(prev => prev?.id === userId ? { ...prev, ...server, ...mergeProgress(server, prev, base) } : prev);
      setProgressBase(createProgressBase(server));
    } catch (e) {
      console.warn('Unable to refresh saved progress:', e);
    } finally {
      refreshingRef.current = false;
    }
  }, []);

  const saveProgress = useCallback(async (): Promise<void> => {
    const local = userRef.current;
    if (!local || savingRef.current) return;
    savingRef.current = true;
    try {
      const saved = { ...local, ...await firebaseAuthService.saveProgress(local.id, local, progressBaseRef.current) };
      savingRef.current = false;
      if (userRef.current?.id !== local.id) return;
      // Keep anything earned while the save was in progress.
      const sent = createProgressBase(local);
      setProgressBase(createProgressBase(saved));
      setUser(prev => prev?.id === local.id ? { ...prev, ...mergeProgress(saved, prev, sent) } : prev);
    } catch (e) {
      console.warn('Progress not saved yet; it stays on this device and will be retried:', e);
    } finally {
      savingRef.current = false;
    }
  }, []);

  // Wait for Firebase Auth to confirm the session before trusting localStorage.
  // onAuthStateChanged fires once on startup: with a User if a valid session exists, or null
  // if the token has expired / user signed out. Only then do we hydrate from localStorage.
  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        // No active Firebase session — clear any stale cached profile.
        localStorage.removeItem('ks2_user');
        setProgressBase(null);
        setUser(null);
      } else {
        // Firebase session is valid — safe to restore the cached profile.
        const savedUser = localStorage.getItem('ks2_user');
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            // Only restore if the cached profile belongs to the authenticated user.
            if (parsedUser?.id === firebaseUser.uid) {
              const migratedUser = migrateUserData(parsedUser);
              if (hasRole(migratedUser, 'student') && switchDeviceChild(migratedUser.id)) {
                window.location.reload();
                return;
              }
              progressBaseRef.current = loadProgressBase(migratedUser.id);
              setUser(migratedUser);
              if (hasRole(migratedUser, 'student')) void refreshProgress(migratedUser.id);
              if (JSON.stringify(migratedUser) !== JSON.stringify(parsedUser)) {
                localStorage.setItem('ks2_user', JSON.stringify(migratedUser));
              }
            } else {
              // Cached profile is for a different user — discard it.
              localStorage.removeItem('ks2_user');
            }
          } catch (error) {
            console.error('Failed to parse user data from localStorage:', error);
            localStorage.removeItem('ks2_user');
          }
        }
      }
      setAuthReady(true);
      // Only run once on mount — unsubscribe immediately after first event.
      unsub();
    });

    const savedSettings = localStorage.getItem('ks2_settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsedSettings }));
      } catch {
        // ignore settings parse errors
      }
    }
  }, []);

  const isParent = hasRole(user, 'parent');
  const isStudent = hasRole(user, 'student');

  // Save to local storage whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('ks2_user', JSON.stringify(user));
    }
  }, [user]);

  // Only when the score changes, not on every change to the profile.
  useEffect(() => {
    if (LEADERBOARD_ENABLED && user && isStudent) void leaderboardService.submitScore(user);
  }, [user?.id, user?.totalPoints, user?.streak, isStudent]);

  // Compute current child from selectedChildId
  const currentChild = linkedChildren.find(c => c.id === selectedChildId) || null;

  const isRefreshingChildren = useRef<boolean>(false);

  const refreshLinkedChildren = useCallback(async (): Promise<void> => {
    if (!user || !isParent || isRefreshingChildren.current) {
      if (!user || !isParent) {
        setLinkedChildren([]);
        setSelectedChildId(null);
      }
      return;
    }

    isRefreshingChildren.current = true;
    try {
      const children = await firebaseAuthService.getParentChildren(user.id);
      setLinkedChildren(children);
      setSelectedChildId((prev) => {
        if (prev && children.some((c) => c.id === prev)) return prev;
        return children.length > 0 ? children[0].id : null;
      });
    } catch (e) {
      console.warn('Unable to load linked children:', e);
      setLinkedChildren([]);
      setSelectedChildId(null);
    } finally {
      isRefreshingChildren.current = false;
    }
  }, [user?.id, isParent]);

  // Keep linked children in sync for parent accounts (initial load + when user changes)
  useEffect(() => {
    if (!user || !isParent) {
      setLinkedChildren([]);
      setSelectedChildId(null);
      return;
    }
    void refreshLinkedChildren();
  }, [user?.id, isParent, refreshLinkedChildren]);

  // Save progress after a quiz, never just because the app was opened. Each save
  // is merged with the latest server copy (see utils/progressSync).
  useEffect(() => {
    if (!user || !isStudent) return;
    if (!progressBaseRef.current) void refreshProgress(user.id);
    else if (hasUnsavedQuizzes(user, progressBaseRef.current)) void saveProgress();
  }, [user?.id, isStudent, user?.quizHistory, refreshProgress, saveProgress]);

  // A quiz finished offline is saved when the connection returns.
  useEffect(() => {
    const retry = () => {
      const current = userRef.current;
      if (!current || !hasRole(current, 'student')) return;
      if (!progressBaseRef.current) void refreshProgress(current.id);
      else if (hasUnsavedQuizzes(current, progressBaseRef.current)) void saveProgress();
    };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [refreshProgress, saveProgress]);

  useEffect(() => {
    localStorage.setItem('ks2_settings', JSON.stringify(settings));
  }, [settings]);

  const setUserProfile = (userProfile: UserProfile) => {
    // A new sign-in delivers the server's copy, so later changes are measured from it.
    if (userRef.current?.id !== userProfile.id) {
      // Rewards on this device may be a brother's or sister's. After a swap the page
      // is reloaded, because the services have already read the other child's data.
      if (hasRole(userProfile, 'student') && switchDeviceChild(userProfile.id)) {
        localStorage.setItem('ks2_user', JSON.stringify(userProfile));
        storeProgressBase(createProgressBase(migrateUserData(userProfile)));
        window.location.replace('/');
        return;
      }
      setProgressBase(hasRole(userProfile, 'student') ? createProgressBase(migrateUserData(userProfile)) : null);
    }
    setUser(userProfile);
  };

  const updateAge = (age: number) => {
    if (!user) return;
    setUser(prev => prev ? { ...prev, age } : null);
  };

  const logout = async (): Promise<void> => {
    // IMPORTANT: await Firebase signOut first.
    // If we clear UI state before signOut completes, LoginView may briefly see a "still signed in"
    // session and immediately re-login, which then gets invalidated when signOut finishes.
    try {
      await firebaseAuthService.logout();
    } catch (e) {
      console.warn('Firebase logout failed:', e);
    } finally {
      setUser(null);
      localStorage.removeItem('ks2_user');
      setProgressBase(null);
      sessionStorage.removeItem('email_verify_banner_dismissed');
      setSelectedChildId(null);
      setLinkedChildren([]);
    }
  };

  const addPoints = (amount: number) => {
    if (!user) return;
    setUser(prev => prev ? { ...prev, totalPoints: prev.totalPoints + amount } : null);
  };

  const markPointsSaved = (amount: number) => {
    const base = progressBaseRef.current;
    if (base) setProgressBase({ ...base, totalPoints: base.totalPoints + amount });
  };

  const updateMastery = (subject: string, topic: string, score: number) => {
    if (!user) return;
    
    setUser(prev => {
      if (!prev) return null;
      
      const currentSubjectMastery = prev.mastery[subject] || {};
      // Simple moving average for mastery or just replace? 
      // Let's do a weighted average: 50% old, 50% new to make progress feel faster
      const oldScore = currentSubjectMastery[topic] || 0;
      const newMasteryScore = oldScore === 0 ? score : Math.round((oldScore * 0.5) + (score * 0.5));

      return {
        ...prev,
        mastery: {
          ...prev.mastery,
          [subject]: {
            ...currentSubjectMastery,
            [topic]: newMasteryScore
          }
        }
      };
    });
  };

  const checkStreak = () => {
    if (!user) return;

    const today = new Date();
    const lastLogin = new Date(user.lastLoginDate);
    
    // Reset time part to compare dates only
    today.setHours(0, 0, 0, 0);
    lastLogin.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(today.getTime() - lastLogin.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day
      setUser(prev => prev ? { 
        ...prev, 
        streak: prev.streak + 1, 
        lastLoginDate: new Date().toISOString() 
      } : null);
    } else if (diffDays > 1) {
      // Missed a day (or more), reset streak
      setUser(prev => prev ? { 
        ...prev, 
        streak: 1, // Reset to 1 for today
        lastLoginDate: new Date().toISOString() 
      } : null);
    } else {
      // Same day, just update login time
      setUser(prev => prev ? { 
        ...prev, 
        lastLoginDate: new Date().toISOString() 
      } : null);
    }
  };

  const checkForNewBadges = (currentUser: UserProfile) => {
    const newBadges: Badge[] = [];
    // Ensure badges array exists
    const currentBadges = currentUser.badges || [];
    const earnedBadgeIds = new Set(currentBadges.map(b => b.id));

    // Helper to find badge
    const getBadge = (id: string) => AVAILABLE_BADGES.find(b => b.id === id)!;

    // 1. First Steps: Complete first quiz (totalPoints > 0)
    if (!earnedBadgeIds.has('first-steps') && currentUser.totalPoints > 0) {
       newBadges.push({ ...getBadge('first-steps'), earnedAt: new Date().toISOString() });
    }

    // 2. Point Collector: Earn 100 points
    if (!earnedBadgeIds.has('point-collector') && currentUser.totalPoints >= 100) {
       newBadges.push({ ...getBadge('point-collector'), earnedAt: new Date().toISOString() });
    }

    // 3. Streak Master: 3-day streak
    if (!earnedBadgeIds.has('streak-master') && currentUser.streak >= 3) {
       newBadges.push({ ...getBadge('streak-master'), earnedAt: new Date().toISOString() });
    }

    // 4. Math Whiz: Score > 80 in Math
    if (!earnedBadgeIds.has('math-whiz')) {
        const mathMastery = currentUser.mastery['Maths'];
        if (mathMastery && Object.values(mathMastery).some(score => score >= 80)) {
            newBadges.push({ ...getBadge('math-whiz'), earnedAt: new Date().toISOString() });
        }
    }

    // 5. Polyglot: Complete a language lesson
    if (!earnedBadgeIds.has('language-learner')) {
         const languages = ['French', 'Spanish', 'German', 'Japanese', 'Romanian', 'Yoruba'];
         const hasLanguageMastery = languages.some(lang => currentUser.mastery[lang]);
         if (hasLanguageMastery) {
             newBadges.push({ ...getBadge('language-learner'), earnedAt: new Date().toISOString() });
         }
    }

    if (newBadges.length > 0) {
      setUser(prev => prev ? { ...prev, badges: [...(prev.badges || []), ...newBadges] } : null);
      // Set pending notification for toast display
      setPendingBadgeNotification(`🎉 You earned new badges: ${newBadges.map(b => b.name).join(', ')}!`);
    }
  };

  // Wrap state updates to check for badges
  useEffect(() => {
    if (user) {
      checkForNewBadges(user);
    }
  }, [user?.totalPoints, user?.streak, JSON.stringify(user?.mastery)]);

  const updateSettings = (partial: Partial<{ aiFallbackEnabled: boolean; adaptiveChallengeEnabled: boolean }>) => {
    setSettings(prev => ({ ...prev, ...partial }));
  };

  // Record quiz session for learning analytics
  const recordQuizSession = (session: QuizSession) => {
    if (!user || !user.quizHistory) return;
    
    setUser(prev => {
      if (!prev || !prev.quizHistory) return prev;
      
      const updatedHistory = [...prev.quizHistory, session].slice(-200);
      
      // Auto-adjust difficulty based on performance
      let newDifficulty = prev.preferredDifficulty || Difficulty.Medium;
      if (session.score < 50) {
        newDifficulty = Difficulty.Easy;
      } else if (session.score >= 85) {
        newDifficulty = Difficulty.Hard;
      }
      
      return {
        ...prev,
        quizHistory: updatedHistory,
        preferredDifficulty: newDifficulty
      };
    });
  };

  // Track time spent learning per subject
  const addTimeSpent = (subject: string, minutes: number) => {
    if (!user || !user.timeSpentLearning) return;
    
    setUser(prev => {
      if (!prev || !prev.timeSpentLearning) return prev;
      
      const currentTime = prev.timeSpentLearning[subject] || 0;
      
      return {
        ...prev,
        timeSpentLearning: {
          ...prev.timeSpentLearning,
          [subject]: currentTime + minutes
        }
      };
    });
  };

  // Calculate weekly progress
  const updateWeeklyProgress = (): WeeklyProgress | null => {
    if (!user || !user.quizHistory) return null;
    
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week (Sunday)
    
    const weekQuizzes = user.quizHistory.filter(quiz => {
      const quizDate = new Date(quiz.completedAt);
      return quizDate >= weekStart;
    });
    
    const weekMinutes = weekQuizzes.reduce((sum, q) => sum + (q.timeSpent / 60), 0);
    const avgScore = weekQuizzes.length > 0
      ? Math.round(weekQuizzes.reduce((sum, q) => sum + q.score, 0) / weekQuizzes.length)
      : 0;
    
    const goal = user.weeklyGoal || 180;
    const goalMet = weekMinutes >= goal;
    
    const weekProgress: WeeklyProgress = {
      week: weekStart.toISOString().split('T')[0],
      minutesLearned: Math.round(weekMinutes),
      quizzesTaken: weekQuizzes.length,
      averageScore: avgScore,
      goalMet
    };
    
    setUser(prev => prev ? { ...prev, weeklyProgress: weekProgress } : null);
    
    return weekProgress;
  };

  // Get performance trends
  const getPerformanceTrends = (subject?: string) => {
    if (!user || !user.quizHistory) {
      return { avgScore: 0, trend: 'stable' as const };
    }
    
    const relevantQuizzes = subject
      ? user.quizHistory.filter(q => q.subject === subject)
      : user.quizHistory;
    
    if (relevantQuizzes.length === 0) {
      return { avgScore: 0, trend: 'stable' as const };
    }
    
    // Calculate trend from last 3 quizzes
    const recentQuizzes = relevantQuizzes.slice(-3);
    const olderQuizzes = relevantQuizzes.slice(-6, -3);
    
    const recentAvg = recentQuizzes.reduce((sum, q) => sum + q.score, 0) / recentQuizzes.length;
    const olderAvg = olderQuizzes.length > 0
      ? olderQuizzes.reduce((sum, q) => sum + q.score, 0) / olderQuizzes.length
      : recentAvg;
    
    const avgScore = Math.round(recentAvg);
    const diff = recentAvg - olderAvg;
    
    let trend: 'improving' | 'stable' | 'declining' = 'stable';
    if (diff > 5) trend = 'improving';
    if (diff < -5) trend = 'declining';
    
    return { avgScore, trend };
  };

  // Suggest next difficulty based on recent performance
  const suggestNextDifficulty = (subject: string, topic: string): Difficulty => {
    if (!user || !user.quizHistory) return Difficulty.Medium;
    
    const recentQuizzes = user.quizHistory
      .filter(q => q.subject === subject && q.topic === topic)
      .slice(-3);
    
    if (recentQuizzes.length === 0) return user.preferredDifficulty;
    
    const avgScore = recentQuizzes.reduce((sum, q) => sum + q.score, 0) / recentQuizzes.length;
    
    if (avgScore >= 85) return Difficulty.Hard;
    if (avgScore < 50) return Difficulty.Easy;
    return Difficulty.Medium;
  };

  // Multi-child support functions
  const selectChild = (childId: string) => {
    if (!hasRole(user, 'parent')) return;
    if (!linkedChildren.some((c) => c.id === childId)) return;
    setSelectedChildId(childId);
  };

  return (
    <UserContext.Provider value={{ 
      user,
      authReady,
      logout, 
      setUser: setUserProfile, 
      updateAge, 
      addPoints, 
      markPointsSaved,
      updateMastery, 
      checkStreak,
      recordQuizSession,
      addTimeSpent,
      updateWeeklyProgress,
      getPerformanceTrends,
      suggestNextDifficulty,
      settings, 
      updateSettings,
      // Multi-child functions
      selectedChildId,
      currentChild,
      linkedChildren,
      selectChild,
      refreshLinkedChildren,
      // Badge notification
      pendingBadgeNotification,
      clearBadgeNotification
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
