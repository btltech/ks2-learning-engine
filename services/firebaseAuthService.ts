// Firebase Authentication & User Management Service
// Supports unlimited parents, children, and simultaneous sessions

import { getApps, getApp, initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
  User,
  setPersistence,
  browserLocalPersistence,
  signInWithCustomToken
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  updateDoc,
  query,
  where,
  getDocs,
  Timestamp,
  increment,
  runTransaction
} from 'firebase/firestore';
import { UserProfile, Difficulty } from '../types';
import { mergeProgress, type ProgressBase, type ProgressFields } from '../utils/progressSync';

/**
 * Ask our own server to send a DemiWura email. False means it could not, and
 * Firebase's plain email should be used instead.
 */
async function sendBrandedEmail(body: { type: 'verify' } | { type: 'reset'; email: string }, user?: User): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  let response: Response;
  try {
    const authorization = user ? { Authorization: `Bearer ${await user.getIdToken()}` } : {};
    response = await fetch('/api/account-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authorization },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.ok) return (await response.json())?.sent === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
  // Too many emails already: asking Firebase as well would get round the limit.
  if (response.status === 429) throw Object.assign(new Error('Too many emails requested'), { code: 'auth/too-many-requests' });
  return false;
}

const sendVerification = async (user: User): Promise<void> => {
  if (!(await sendBrandedEmail({ type: 'verify' }, user))) await sendEmailVerification(user);
};

const stripZeroWidth = (value: string) => value.replace(/[\u200B-\u200D\uFEFF]/g, '');
const normalizeEmail = (email: string) => stripZeroWidth(email).trim();
// Don't trim passwords (spaces can be valid). Do remove zero-width chars from autofill.
const normalizePassword = (password: string) => stripZeroWidth(password);

const isTemporaryProfileError = (error: any): boolean => {
  const value = `${error?.code || ''} ${error?.message || error || ''}`.toLowerCase();
  return /resource[-_ ]exhausted|quota|unavailable|deadline[-_ ]exceeded|network-request-failed/.test(value);
};

const readCachedProfile = (uid: string, claims: Record<string, any>): UserProfile | null => {
  if (typeof localStorage === 'undefined') return null;
  try {
    const cached = JSON.parse(localStorage.getItem('ks2_user') || 'null');
    if (cached?.id !== uid || typeof cached?.role !== 'string') return null;

    // Never trust local storage alone for privileged roles. A user may edit it
    // in DevTools; admin and teacher access must agree with signed ID-token claims.
    const cachedRoles = Array.from(new Set([cached.role, ...(cached.roles || [])])) as UserProfile['roles'];
    const verifiedRoles = cachedRoles.filter((role) =>
      role === 'admin'
        ? claims.admin === true
        : role === 'teacher'
          ? claims.teacher === true || claims.admin === true
          : role === 'parent' || role === 'student'
    );
    if (verifiedRoles.length === 0) return null;
    const role = verifiedRoles.includes(cached.role) ? cached.role : verifiedRoles[0];
    return { ...cached, role, roles: verifiedRoles } as UserProfile;
  } catch {
    return null;
  }
};

const buildVerifiedSessionProfile = async (firebaseUser: User): Promise<UserProfile | null> => {
  // Claims are signed by Firebase and remain available even when Firestore's
  // daily read quota is exhausted. They provide a safe emergency profile for
  // privileged accounts until the normal profile can be read again.
  const tokenResult = await firebaseUser.getIdTokenResult().catch(() => null);
  const claims = tokenResult?.claims || {};
  const cached = readCachedProfile(firebaseUser.uid, claims);
  if (cached) return cached;

  const roles: UserProfile['roles'] = [];
  if (claims.admin === true) roles.push('admin', 'parent');
  if (claims.teacher === true && !roles.includes('teacher')) roles.push('teacher');
  if (claims.parent === true && !roles.includes('parent')) roles.push('parent');
  if (claims.student === true && !roles.includes('student')) roles.push('student');
  if (roles.length === 0) return null;

  const role = roles.includes('admin')
    ? 'admin'
    : roles.includes('parent')
      ? 'parent'
      : roles.includes('teacher')
        ? 'teacher'
        : 'student';

  return {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
    role,
    roles,
    age: 9,
    avatarConfig: { color: '#4F46E5' },
    totalPoints: 0,
    unlockedItems: [],
    badges: [],
    streak: 0,
    lastLoginDate: new Date().toISOString(),
    mastery: {},
    timeSpentLearning: {},
    quizHistory: [],
    preferredDifficulty: Difficulty.Medium,
    ...(roles.includes('parent') ? { childrenIds: [] } : {}),
  };
};

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Firebase Configuration - using existing config from .env
const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY,
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase (use existing app if already initialized)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Enable persistent login
setPersistence(auth, browserLocalPersistence).catch(err => {
  console.warn('Firebase persistence setup:', err);
});

export const firebaseAuthService = {
  /**
   * Register a new user (parent, student, teacher, or admin)
   */
  register: async (
    email: string,
    password: string,
    name: string,
    role: 'student' | 'parent' | 'teacher' | 'admin',
    age?: number
  ): Promise<UserProfile & { verificationEmailSent: boolean }> => {
    let firebaseUser: User | null = null;
    try {
      if (role !== 'parent') {
        throw new Error('Public registration is available for parent accounts only. Teacher and administrator access must be issued by an administrator.');
      }
      const normalizedEmail = normalizeEmail(email);
      const normalizedPassword = normalizePassword(password);
      // Create Firebase Auth account
      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, normalizedPassword);
      firebaseUser = userCredential.user;
      // Account creation already returns a freshly-issued token. Do not force a
      // second Secure Token API exchange before the first Firestore request.
      await firebaseUser.getIdToken();

      // Generate unique codes
      const userId = firebaseUser.uid;
      const childCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      let parentCode = role === 'parent'
        ? Math.random().toString(36).substring(2, 8).toUpperCase()
        : undefined;

      // Create user profile in Firestore - only include defined fields
      const userProfile: UserProfile = {
        id: userId,
        name,
        role,
        roles: [role],
        age: age || 9,
        avatarConfig: { color: '#4F46E5' },
        totalPoints: 0,
        unlockedItems: [],
        badges: [],
        streak: 0,
        lastLoginDate: new Date().toISOString(),
        mastery: {},
        timeSpentLearning: {},
        quizHistory: [],
        preferredDifficulty: Difficulty.Medium,
        childCode,
        ...(role === 'parent'
          ? {
              parentCode,
              childrenIds: [],
            }
          : {}),
      };

      // Build Firestore document - explicitly include only defined values
      const firestoreDoc: Record<string, any> = {
        id: userId,
        name,
        role,
        roles: [role],
        age: age || 9,
        avatarConfig: { color: '#4F46E5' },
        totalPoints: 0,
        unlockedItems: [],
        badges: [],
        streak: 0,
        lastLoginDate: new Date().toISOString(),
        mastery: {},
        timeSpentLearning: {},
        quizHistory: [],
        preferredDifficulty: Difficulty.Medium,
        childCode,
        email: normalizedEmail,
        emailVerified: false,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      // Only add parent-specific fields for parents
      if (role === 'parent') {
        firestoreDoc.parentCode = parentCode;
        firestoreDoc.childrenIds = [];
      }

      await setDoc(doc(db, 'users', userId), firestoreDoc);

      // The account already exists here, so a failed email must not undo it: the
      // reminder shown after sign-in can send another.
      const verificationEmailSent = await sendVerification(firebaseUser).then(() => true, (error) => {
        console.warn('Verification email not sent:', error);
        return false;
      });

      // Reserve a guaranteed-unique parent code via server (best-effort).
      const isTestEnv =
        typeof process !== 'undefined' &&
        typeof (process as any).env === 'object' &&
        (Boolean((process as any).env.VITEST) || (process as any).env.NODE_ENV === 'test');

      if (role === 'parent' && typeof window !== 'undefined' && !isTestEnv) {
        try {
          const token = await firebaseUser.getIdToken();
          const url = new URL('/api/parent-code', window.location.origin).toString();
          const resp = await fetch(url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await resp.json().catch(() => ({}));
          if (resp.ok && typeof data?.parentCode === 'string') {
            parentCode = data.parentCode;
            userProfile.parentCode = parentCode;
          } else if (!resp.ok) {
            console.warn('Parent code reservation failed:', data?.error || resp.statusText);
          }
        } catch (e) {
          console.warn('Parent code reservation failed:', e);
        }
      }

      return { ...userProfile, verificationEmailSent };
    } catch (error: any) {
      console.error('Registration error:', error);
      // If Firestore profile creation fails, avoid leaving the app in a signed-in state.
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
      throw new Error(
        (error?.code ? `${error.code}: ` : '') + (error?.message || 'Registration failed')
      );
    }
  },

  /**
   * Regenerate a guaranteed-unique parent code (parent accounts only).
   */
  regenerateParentCode: async (): Promise<string> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('You must be logged in.');

    const token = await firebaseUser.getIdToken();
    const resp = await fetch('/api/parent-code', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.error || 'Failed to regenerate parent code.');
    }
    const parentCode = typeof data?.parentCode === 'string' ? data.parentCode : '';
    if (!parentCode) throw new Error('Response missing parent code.');
    return parentCode;
  },

  /**
   * Delete a child profile (server-side).
   */
  deleteChild: async (childId: string): Promise<void> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('You must be logged in.');
    const token = await firebaseUser.getIdToken();

    const resp = await fetch('/api/parent/delete-child', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ childId }),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.error || 'Failed to delete child.');
    }
  },

  /**
   * Set/reset a child's PIN by storing a one-way hash on the child profile.
   * Parents can do this for their own children (rules allow).
   */
  setChildPin: async (childId: string, pin: string): Promise<void> => {
    const normalizedPin = stripZeroWidth(pin).trim();
    if (!/^[0-9]{4,6}$/.test(normalizedPin)) {
      throw new Error('PIN must be 4 to 6 digits.');
    }

    // Hash ties the PIN to the childId so it can't be reused to locate other children.
    const childPinHash = await sha256Hex(`pin:${childId}:${normalizedPin}`);
    await updateDoc(doc(db, 'users', childId), {
      childPinHash,
      updatedAt: Timestamp.now(),
    });
  },

  /**
   * Create and link a child profile from the authenticated parent portal.
   * The server stores only a child-specific hash of the PIN.
   */
  createChild: async (params: { name: string; age: number; pin: string }): Promise<{ id: string; name: string; age: number }> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('You must be logged in as a parent.');

    const name = stripZeroWidth(params.name).trim();
    const pin = stripZeroWidth(params.pin).trim();
    if (!name || name.length > 40) throw new Error('Child name must be between 1 and 40 characters.');
    if (!Number.isInteger(params.age) || params.age < 5 || params.age > 18) {
      throw new Error('Child age must be between 5 and 18.');
    }
    if (!/^[0-9]{4,6}$/.test(pin)) throw new Error('PIN must be 4 to 6 digits.');

    const token = await firebaseUser.getIdToken();
    const response = await fetch('/api/parent/create-child', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, age: params.age, pin }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.child?.id) {
      throw new Error(data?.error || 'Failed to create child profile.');
    }
    return data.child;
  },

  /**
   * Login user with email and password
   */
  login: async (email: string, password: string): Promise<UserProfile> => {
    let firebaseUser: User | null = null;
    try {
      const normalizedEmail = normalizeEmail(email);
      const normalizedPassword = normalizePassword(password);

      const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, normalizedPassword);
      firebaseUser = userCredential.user;
      // Password sign-in already returns a freshly-issued token containing the
      // current claims. Forcing an immediate refresh adds an unnecessary
      // /token request and can turn a successful sign-in into a 400 failure.
      await firebaseUser.getIdToken();

      // Fetch user profile from Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (!userDoc.exists()) {
        // Sign-up was interrupted before the profile was saved. Only parents can
        // register themselves, and the database rules accept nothing else here.
        const childCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newProfile: UserProfile = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || email.split('@')[0],
          role: 'parent',
          roles: ['parent'],
          age: 9,
          avatarConfig: { color: '#4F46E5' },
          totalPoints: 0,
          unlockedItems: [],
          badges: [],
          streak: 0,
          lastLoginDate: new Date().toISOString(),
          mastery: {},
          timeSpentLearning: {},
          quizHistory: [],
          preferredDifficulty: Difficulty.Medium,
          childCode,
          childrenIds: [],
          parentCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        };
        
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          ...newProfile,
          email: firebaseUser.email || normalizedEmail,
          emailVerified: firebaseUser.emailVerified,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        
        return newProfile;
      }

      const userProfile = userDoc.data() as UserProfile;

      // ---- Role migration / bootstrap ----
      // 1) If `roles` is missing, set it to the existing single role.
      //    Security rules will only allow this exact migration.
      if (!(userProfile as any).roles) {
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            roles: [userProfile.role],
            updatedAt: Timestamp.now(),
          });
          (userProfile as any).roles = [userProfile.role];
        } catch (e) {
          // Non-fatal: continue with legacy single-role behavior
          console.warn('Unable to migrate roles field:', e);
        }
      }
      
      // Login must not fail just because this non-essential activity write is
      // temporarily unavailable or its daily quota has been exhausted.
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          lastLoginDate: new Date().toISOString(),
          updatedAt: Timestamp.now(),
        });
      } catch (updateError) {
        console.warn('Unable to update lastLoginDate:', updateError);
      }

      return userProfile;
    } catch (error: any) {
      console.error('Login error:', error);
      if (firebaseUser && isTemporaryProfileError(error)) {
        const fallback = await buildVerifiedSessionProfile(firebaseUser);
        if (fallback) return fallback;
        // Authentication succeeded. Preserve it so a reload can recover as soon
        // as Firestore is available, and do not misreport this as a bad password.
        throw new Error(
          'Your password was accepted, but the profile database has temporarily exhausted its daily quota. Your session is preserved; please try again after the quota resets.'
        );
      }

      // Permanent profile failures should not leave a half-authenticated session.
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
      throw new Error((error?.code ? `${error.code}: ` : '') + (error?.message || 'Login failed'));
    }
  },

  /**
   * Child quick login with parent code + name + age (no email/password).
   * This calls a server-side endpoint that validates the parent code,
   * creates a linked child profile, and returns a Firebase custom token.
   */
  loginChildWithParentCode: async (params: {
    parentCode: string;
    name: string;
    age: number;
    pin?: string;
    turnstileToken?: string;
  }): Promise<UserProfile> => {
    const parentCode = stripZeroWidth(params.parentCode).trim().toUpperCase();
    const name = stripZeroWidth(params.name).trim();
    const age = params.age;
    const pin = typeof params.pin === 'string' ? stripZeroWidth(params.pin).trim() : '';
    const turnstileToken =
      typeof params.turnstileToken === 'string' ? stripZeroWidth(params.turnstileToken).trim() : '';

    if (!parentCode || parentCode.length !== 6) {
      throw new Error('Parent code must be exactly 6 characters.');
    }
    if (!name) {
      throw new Error('Please enter your name.');
    }
    if (!Number.isFinite(age) || age < 5 || age > 18) {
      throw new Error('Please choose a valid age.');
    }
    if (pin && !/^[0-9]{4,6}$/.test(pin)) {
      throw new Error('PIN must be 4 to 6 digits.');
    }

    const response = await fetch('/api/child-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentCode, name, age, pin, turnstileToken }),
    });

    if (!response.ok) {
      let message = 'Unable to start child session. Please try again.';
      try {
        const error = await response.json();
        message = error?.error || message;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    const data = (await response.json()) as { customToken?: string };
    if (!data.customToken) {
      throw new Error('Child session response missing token.');
    }

    const userCredential = await signInWithCustomToken(auth, data.customToken);
    const firebaseUser = userCredential.user;
    // Custom-token sign-in also returns a fresh ID token.
    await firebaseUser.getIdToken();

    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!userDoc.exists()) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
      throw new Error('Child profile not found. Please try again.');
    }

    const userProfile = userDoc.data() as UserProfile;

    // Update last login date for the child profile (allowed by rules)
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        lastLoginDate: new Date().toISOString(),
        updatedAt: Timestamp.now(),
      });
    } catch (e) {
      console.warn('Unable to update child lastLoginDate:', e);
    }

    return userProfile;
  },

  /**
   * Get currently authenticated user
   */
  getCurrentUser: async (): Promise<UserProfile | null> => {
    return new Promise((resolve) => {
      const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
        unsubscribe();
        if (!firebaseUser) {
          resolve(null);
          return;
        }

        try {
          // Let Firebase reuse a valid cached token. Forcing a refresh here makes
          // every page load exchange the persisted refresh token; after a password
          // reset that token is revoked and the login screen receives a 400 before
          // the stale session can be cleared normally.
          await firebaseUser.getIdToken();
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (!userDoc.exists()) {
            resolve(null);
            return;
          }

          const userProfile = userDoc.data() as UserProfile;

          // Migrate legacy users to `roles: [role]` (safe migration enforced by rules)
          if (!(userProfile as any).roles) {
            try {
              await updateDoc(doc(db, 'users', firebaseUser.uid), {
                roles: [userProfile.role],
                updatedAt: Timestamp.now(),
              });
              (userProfile as any).roles = [userProfile.role];
            } catch (e) {
              console.warn('Unable to migrate roles field (getCurrentUser):', e);
            }
          }

          resolve(userProfile);
        } catch (error) {
          console.error('Error fetching current user:', error);
          if (isTemporaryProfileError(error)) {
            const fallback = await buildVerifiedSessionProfile(firebaseUser);
            resolve(fallback);
            return;
          }
          // Avoid getting stuck in a state where Auth is present but profile reads fail.
          try {
            await signOut(auth);
          } catch {
            // ignore
          }
          resolve(null);
        }
      });
    });
  },

  /**
   * Logout current user
   */
  logout: async (): Promise<void> => {
    await signOut(auth);
  },

  /**
   * Check if current user's email is verified
   */
  isEmailVerified: (): boolean => {
    const user = auth.currentUser;
    if (!user) return false;
    // Child profiles created via custom token won't have an email; skip verification banner.
    if (!user.email) return true;
    return user.emailVerified;
  },

  /**
   * Resend email verification
   */
  resendVerificationEmail: async (): Promise<void> => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user logged in');
    }
    if (!user.email) {
      throw new Error('No email address on this account');
    }
    if (user.emailVerified) {
      throw new Error('Email is already verified');
    }
    try {
      await sendVerification(user);
    } catch (error: any) {
      if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many requests. Please wait a few minutes and try again.');
      }
      throw new Error('Failed to send verification email. Please try again.');
    }
  },

  /**
   * Refresh user auth state (to check if email was verified)
   */
  refreshAuthState: async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!user) return false;
    await user.reload();
    return user.emailVerified;
  },

  /**
   * Send password reset email
   */
  sendPasswordReset: async (email: string): Promise<void> => {
    try {
      const address = normalizeEmail(email);
      if (await sendBrandedEmail({ type: 'reset', email: address })) return;
      // The backup uses Firebase's own page and needs no address of ours to be approved.
      await sendPasswordResetEmail(auth, address);
    } catch (error: any) {
      // Never reveal which addresses have an account; the screen's wording covers both.
      if (error.code === 'auth/user-not-found') return;
      console.error('Password reset error:', error);
      // Provide user-friendly error messages
      if (error.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many requests. Please try again later.');
      } else if (error.code === 'auth/network-request-failed') {
        throw new Error('Could not reach the password service. Check your connection and try again.');
      } else if (
        error.code === 'auth/unauthorized-continue-uri' ||
        error.code === 'auth/invalid-continue-uri' ||
        error.code === 'auth/missing-continue-uri'
      ) {
        throw new Error('Password reset is not configured for this website address. Please contact support.');
      }
      throw new Error('Failed to send reset email. Please try again.');
    }
  },

  /** Confirm an email address with the code from the email. */
  confirmEmail: async (code: string): Promise<void> => {
    await applyActionCode(auth, code);
    await auth.currentUser?.reload().catch(() => {});
  },

  /** Check a password-reset code. Returns the email address it is for. */
  checkPasswordResetCode: (code: string): Promise<string> => verifyPasswordResetCode(auth, code),

  /** Save the new password chosen from a password-reset email. */
  savePasswordReset: (code: string, password: string): Promise<void> => confirmPasswordReset(auth, code, password),

  /**
   * Update user profile
   */
  updateUserProfile: async (userId: string, updates: Partial<UserProfile>): Promise<void> => {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  },

  /**
   * Read the signed-in learner's saved profile. Returns null if it cannot be
   * found, and throws if the server cannot be reached.
   */
  fetchOwnProfile: async (userId: string): Promise<UserProfile | null> => {
    const snapshot = await getDocFromServer(doc(db, 'users', userId));
    return snapshot.exists() ? (snapshot.data() as UserProfile) : null;
  },

  /**
   * Save what changed on this device on top of the latest saved progress, in
   * one transaction, so another device's progress is never replaced.
   */
  saveProgress: async (userId: string, local: UserProfile, base: ProgressBase | null): Promise<ProgressFields> => {
    const userRef = doc(db, 'users', userId);
    return runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(userRef);
      if (!snapshot.exists()) throw new Error('Learner profile not found');
      const merged = mergeProgress(snapshot.data() as UserProfile, local, base);
      transaction.update(userRef, { ...merged, updatedAt: Timestamp.now() });
      return merged;
    });
  },

  /**
   * Increment user's points safely (atomic server-side increment).
   */
  incrementUserPoints: async (userId: string, amount: number): Promise<void> => {
    const delta = Math.trunc(amount);
    if (!Number.isFinite(delta) || delta === 0) return;
    await updateDoc(doc(db, 'users', userId), {
      totalPoints: increment(delta),
      updatedAt: Timestamp.now(),
    });
  },

  /**
   * Link child to parent using child code
   */
  linkChildToParent: async (parentId: string, childCode: string): Promise<boolean> => {
    try {
      // Find child by code
      const childQuery = query(
        collection(db, 'users'),
        where('childCode', '==', childCode)
      );
      const childDocs = await getDocs(childQuery);

      if (childDocs.empty) {
        throw new Error('Invalid child code');
      }

      const childDoc = childDocs.docs[0];
      const childId = childDoc.id;

      // Update parent's childrenIds
      const parentDocRef = doc(db, 'users', parentId);
      const parentDoc = await getDoc(parentDocRef);
      const parentData = parentDoc.data() as UserProfile;

      const updatedChildrenIds = [...(parentData.childrenIds || []), childId];
      await updateDoc(parentDocRef, {
        childrenIds: updatedChildrenIds,
        updatedAt: Timestamp.now(),
      });

      // Update child's parentId
      await updateDoc(doc(db, 'users', childId), {
        parentId,
        updatedAt: Timestamp.now(),
      });

      return true;
    } catch (error) {
      console.error('Error linking child to parent:', error);
      return false;
    }
  },

  /**
   * Get all children for a parent
   */
  getParentChildren: async (parentId: string): Promise<UserProfile[]> => {
    try {
      const childIdSet = new Set<string>();

      // Preferred model: users/{parentId}/children/{childId}
      try {
        const linksSnap = await getDocs(collection(db, 'users', parentId, 'children'));
        linksSnap.docs.forEach((d) => {
          if (d.id) childIdSet.add(d.id);
        });
      } catch (e) {
        console.warn('Unable to read children subcollection:', e);
      }

      // Legacy model: parent document `childrenIds` array (merged for backwards compatibility)
      const parentDoc = await getDoc(doc(db, 'users', parentId));
      if (parentDoc.exists()) {
        const parentData = parentDoc.data() as UserProfile;
        (parentData.childrenIds || []).forEach((id) => {
          if (id) childIdSet.add(id);
        });
      }

      if (childIdSet.size === 0) return [];

      const children: UserProfile[] = [];
      for (const childId of Array.from(childIdSet)) {
        const childDoc = await getDoc(doc(db, 'users', childId));
        if (childDoc.exists()) {
          children.push(childDoc.data() as UserProfile);
        }
      }

      return children;
    } catch (error) {
      console.error('Error fetching parent children:', error);
      return [];
    }
  },

  /**
   * Get child data (for parent monitoring)
   */
  getChildProfile: async (childId: string): Promise<UserProfile | null> => {
    try {
      const childDoc = await getDoc(doc(db, 'users', childId));
      return childDoc.exists() ? (childDoc.data() as UserProfile) : null;
    } catch (error) {
      console.error('Error fetching child profile:', error);
      return null;
    }
  },

  /**
   * Update child's learning data (parent can update)
   */
  updateChildProgress: async (
    childId: string,
    updates: {
      totalPoints?: number;
      badges?: any[];
      streak?: number;
      mastery?: UserProfile['mastery'];
    }
  ): Promise<void> => {
    await updateDoc(doc(db, 'users', childId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  },

  /**
   * Reset child's profile (parent action)
   */
  resetChildProfile: async (childId: string): Promise<void> => {
    await updateDoc(doc(db, 'users', childId), {
      totalPoints: 0,
      badges: [],
      streak: 0,
      mastery: {},
      unlockedItems: [],
      updatedAt: Timestamp.now(),
    });
  },

  /**
   * Get all active sessions for a user (for multi-device support)
   */
  getActiveSession: async (): Promise<User | null> => {
    return auth.currentUser;
  },

  /**
   * List all users (admin only - filtered query)
   */
  searchUsers: async (searchTerm: string): Promise<UserProfile[]> => {
    try {
      const usersQuery = query(
        collection(db, 'users'),
        where('name', '>=', searchTerm),
        where('name', '<=', searchTerm + '\uf8ff')
      );
      const docs = await getDocs(usersQuery);
      return docs.docs.map(d => d.data() as UserProfile);
    } catch (error) {
      console.error('Error searching users:', error);
      return [];
    }
  },
};

export { auth, db };
