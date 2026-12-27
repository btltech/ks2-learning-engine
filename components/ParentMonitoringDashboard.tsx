import './ClearPathParent.css';
import React, { useState, useMemo } from 'react';
import { AcademicCapIcon, FireIcon, StarIcon, Cog6ToothIcon, TrashIcon } from '@heroicons/react/24/solid';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ChildSelector from './ChildSelector';
import ParentActivityLog from './ParentActivityLog';
import ProgressNotifications, { Notification } from './ProgressNotifications';
import AgeGroupedLeaderboard from './AgeGroupedLeaderboard';
import SubjectProgressCharts from './SubjectProgressCharts';
import { useUser } from '../context/UserContext';
import { LEADERBOARD_ENABLED } from '../utils/features';
import { forgetDeviceChild } from '../utils/childDeviceData';
import { firebaseAuthService } from '../services/firebaseAuthService';
import { generateLearningInsights, generateProgressReport } from '../services/geminiService';
import { parseParentWorkspaceTab } from '../utils/dashboardRoutes';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { OwlLogo } from './sunny/OwlLogo';
import { Chip } from './sunny/Chip';
import { getLearningAge, getSchoolYear, year3StartFor } from '../utils/schoolYear';
import type { YearGroup } from '../types';

interface ParentMonitoringDashboardProps {
  onLogout: () => void | Promise<void>;
}

const ParentMonitoringDashboard: React.FC<ParentMonitoringDashboardProps> = ({ onLogout }) => {
  const { user, setUser, currentChild, linkedChildren, selectedChildId, selectChild, refreshLinkedChildren } = useUser();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseParentWorkspaceTab(searchParams.get('tab'));
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [progressReport, setProgressReport] = useState('');
  const [learningReport, setLearningReport] = useState('');
  const [reportLoading, setReportLoading] = useState<'progress' | 'learning' | null>(null);
  const [reportError, setReportError] = useState('');
  const resetDialogRef = useModalAccessibility(() => setShowResetConfirm(false), showResetConfirm);

  // Get real child data from context
  const selectedChild = currentChild || linkedChildren?.[0] || null;
  
  // Calculate real student data from the selected child
  const studentData = useMemo(() => {
    if (!selectedChild) {
      return {
        name: 'No child selected',
        totalPointsEarned: 0,
        currentStreak: 0,
        badges: 0,
        subjects: {} as Record<string, { progress: number; lastActive: string; topicsMastered: number }>,
        recentActivity: [] as Array<{ date: string; activity: string; score?: number }>
      };
    }

    // Calculate subject progress from mastery data
    const mastery = selectedChild.mastery || {};
    const subjects: Record<string, { progress: number; lastActive: string; topicsMastered: number }> = {};
    
    Object.entries(mastery).forEach(([subject, topics]) => {
      const topicValues = Object.values(topics || {});
      const avgProgress = topicValues.length > 0 
        ? Math.round(topicValues.reduce((sum, val) => sum + val, 0) / topicValues.length)
        : 0;
      const mastered = topicValues.filter(v => v >= 80).length;
      
      subjects[subject] = {
        progress: avgProgress,
        lastActive: selectedChild.lastLoginDate
          ? new Date(selectedChild.lastLoginDate).toLocaleDateString('en-GB')
          : 'No activity yet',
        topicsMastered: mastered
      };
    });

    // Get recent activity from quiz history
    const quizHistory = [...(selectedChild.quizHistory || [])]
      .filter((quiz) => Number.isFinite(new Date(quiz.completedAt).getTime()))
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    const recentActivity = quizHistory.slice(0, 5).map((quiz) => {
      const date = new Date(quiz.completedAt);
      const today = new Date();
      const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      const dateStr = diffDays === 0 ? 'Today' : diffDays === 1 ? 'Yesterday' : `${diffDays} days ago`;
      
      return {
        date: dateStr,
        activity: `Completed ${quiz.topic} Quiz`,
        score: quiz.score
      };
    });

    return {
      name: selectedChild.name || 'Learner',
      totalPointsEarned: selectedChild.totalPoints || 0,
      currentStreak: selectedChild.streak || 0,
      badges: selectedChild.badges?.length || 0,
      subjects,
      recentActivity
    };
  }, [selectedChild]);

  // Format children for selector
  const childrenForSelector = useMemo(() => {
    return (linkedChildren || []).map(child => ({
      id: child.id,
      name: child.name || 'Child',
      age: child.age || 9,
      schoolYear: getSchoolYear(child),
    }));
  }, [linkedChildren]);

  const handleRegenerateParentCode = async () => {
    const newCode = await firebaseAuthService.regenerateParentCode();
    if (user) {
      setUser({ ...user, parentCode: newCode });
    }
  };

  const handleRenameChild = async (childId: string, newName: string) => {
    await firebaseAuthService.updateUserProfile(childId, { name: newName });
    await refreshLinkedChildren();
  };

  const handleSetChildPin = async (childId: string, pin: string) => {
    await firebaseAuthService.setChildPin(childId, pin);
  };

  const handleSetSchoolYear = async (childId: string, year: YearGroup) => {
    await firebaseAuthService.updateUserProfile(childId, { year3Start: year3StartFor(year) });
    await refreshLinkedChildren();
  };

  const handleCreateChild = async ({ schoolYear, ...details }: { name: string; age: number; pin: string; schoolYear: YearGroup | null }) => {
    const child = await firebaseAuthService.createChild(details);
    if (schoolYear) {
      // The profile already exists, so a failure here must not look like a failed sign-up.
      await firebaseAuthService.updateUserProfile(child.id, { year3Start: year3StartFor(schoolYear) })
        .catch((error) => console.warn('School year not saved; it can be set from the child list:', error));
    }
    await refreshLinkedChildren();
    selectChild(child.id);
    return child;
  };

  const handleDeleteChild = async (childId: string) => {
    await firebaseAuthService.deleteChild(childId);
    forgetDeviceChild(childId);
    await refreshLinkedChildren();
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleGenerateReport = async (kind: 'progress' | 'learning') => {
    if (!selectedChild) return;
    setReportLoading(kind);
    setReportError('');
    try {
      if (kind === 'progress') {
        const report = await generateProgressReport(selectedChild, getLearningAge(selectedChild), selectedChild.name);
        setProgressReport(report);
      } else {
        const report = await generateLearningInsights(
          selectedChild,
          selectedChild.quizHistory || [],
          getLearningAge(selectedChild),
          selectedChild.name,
        );
        setLearningReport(report);
      }
    } catch (reason) {
      setReportError(reason instanceof Error ? reason.message : 'Unable to generate this report right now.');
    } finally {
      setReportLoading(null);
    }
  };

  const handleResetActivity = async () => {
    if (!selectedChild) return;
    try {
      await firebaseAuthService.resetChildProfile(selectedChild.id);
      await refreshLinkedChildren();
      alert(`✅ All activities for ${studentData.name} have been reset.`);
    } catch (e) {
      console.error('Reset activity failed:', e);
      alert('Failed to reset activities. Please try again.');
    } finally {
      setShowResetConfirm(false);
    }
  };

  const handleResetMastery = async () => {
    if (!selectedChild) return;
    try {
      await firebaseAuthService.updateChildProgress(selectedChild.id, { mastery: {} });
      await refreshLinkedChildren();
      alert(`✅ Mastery progress reset for ${studentData.name}.`);
    } catch (e) {
      console.error('Reset mastery failed:', e);
      alert('Failed to reset mastery. Please try again.');
    }
  };

  const handleResetPoints = async () => {
    if (!selectedChild) return;
    try {
      await firebaseAuthService.updateChildProgress(selectedChild.id, { totalPoints: 0 });
      await refreshLinkedChildren();
      alert(`✅ Points reset for ${studentData.name}.`);
    } catch (e) {
      console.error('Reset points failed:', e);
      alert('Failed to reset points. Please try again.');
    }
  };

  const handleResetStreak = async () => {
    if (!selectedChild) return;
    try {
      await firebaseAuthService.updateChildProgress(selectedChild.id, { streak: 0 });
      await refreshLinkedChildren();
      alert(`✅ Streak reset for ${studentData.name}.`);
    } catch (e) {
      console.error('Reset streak failed:', e);
      alert('Failed to reset streak. Please try again.');
    }
  };

  return (
    <div className="clear-path-parent cp-page cp-monitor min-h-screen flex flex-col bg-gradient-to-b from-purple-50 to-blue-50">
      {/* Notifications Toast */}
      <ProgressNotifications
        notifications={notifications}
        onDismiss={handleDismissNotification}
        maxVisible={3}
      />
      {/* Header */}
      <header className="cp-header bg-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <button type="button" onClick={() => navigate('/')} className="sunny-brand-target flex min-w-0 items-center gap-3 rounded-lg p-2 hover:bg-purple-50" aria-label="Return to parent home">
                <OwlLogo height={32} decorative />
                <Chip className="hidden sm:inline-flex">Parent Portal</Chip>
              </button>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Monitoring: <span className="text-purple-600">{studentData.name}</span>
          </h1>
          <p className="text-gray-600">Track your child's learning progress and insights</p>
        </div>

        {/* Child Selector */}
        <ChildSelector
          children={childrenForSelector}
          selectedChildId={selectedChildId}
          onSelectChild={selectChild}
          parentCode={user?.parentCode}
          onRefresh={refreshLinkedChildren}
          onRegenerateCode={handleRegenerateParentCode}
          onCreateChild={handleCreateChild}
          onSetChildPin={handleSetChildPin}
          onRenameChild={handleRenameChild}
          onSetSchoolYear={handleSetSchoolYear}
          onDeleteChild={handleDeleteChild}
        />

        {/* Key Stats */}
        <div className="cp-stats grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Points Earned</p>
                <p className="text-3xl font-bold text-blue-600">{studentData.totalPointsEarned}</p>
              </div>
              <StarIcon className="h-12 w-12 text-blue-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Current Streak</p>
                <p className="text-3xl font-bold text-orange-600">{studentData.currentStreak} days</p>
              </div>
              <FireIcon className="h-12 w-12 text-orange-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Badges Earned</p>
                <p className="text-3xl font-bold text-green-600">{studentData.badges}</p>
              </div>
              <span className="text-4xl">🏅</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Subjects</p>
                <p className="text-3xl font-bold text-purple-600">{Object.keys(studentData.subjects).length}</p>
              </div>
              <AcademicCapIcon className="h-12 w-12 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="cp-tabs flex gap-2 sm:gap-4 mb-8 overflow-x-auto pb-2" role="tablist" aria-label="Parent dashboard sections">
          {(['overview', 'progress', 'insights', 'leaderboard', 'reports', 'settings'] as const).filter((tab) => tab !== 'leaderboard' || LEADERBOARD_ENABLED).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSearchParams(tab === 'overview' ? {} : { tab })}
              onKeyDown={(event) => {
                const offsets: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                if (!(event.key in offsets) && event.key !== 'Home' && event.key !== 'End') return;
                event.preventDefault();
                const tabs = [...(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') || [])];
                const current = tabs.indexOf(event.currentTarget);
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + offsets[event.key] + tabs.length) % tabs.length;
                tabs[next]?.focus();
                tabs[next]?.click();
              }}
              role="tab"
              id={`parent-tab-${tab}`}
              aria-controls={`parent-panel-${tab}`}
              aria-selected={activeTab === tab}
              tabIndex={activeTab === tab ? 0 : -1}
              className={`px-6 py-3 rounded-lg font-bold whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab === 'settings' ? '⚙️ Settings' : tab === 'leaderboard' ? '🏆 Leaderboard' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div id="parent-panel-overview" role="tabpanel" aria-labelledby="parent-tab-overview" className="cp-overview grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Subject Progress Charts */}
            <div className="lg:col-span-2">
              <SubjectProgressCharts
                subjects={Object.keys(selectedChild?.mastery || {})}
                studentName={studentData.name}
                childMastery={selectedChild?.mastery}
              />
            </div>

            {/* Activity Log Sidebar */}
            <div>
              <ParentActivityLog
                childId={selectedChild?.id || 'default'}
                childName={studentData.name}
                childData={selectedChild}
              />
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div id="parent-panel-progress" role="tabpanel" aria-labelledby="parent-tab-progress" className="bg-white rounded-xl shadow-md p-4 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Learning Progress</h2>
            {Object.keys(studentData.subjects).length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-5xl mb-4">📚</p>
                <p className="text-lg">No subject progress yet.</p>
                <p className="text-sm">Progress will appear here as your child completes quizzes.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Object.entries(studentData.subjects).map(([subject, subjectData]) => {
                  const data = subjectData as { progress: number; lastActive: string; topicsMastered: number };
                  return (
                    <div key={subject} className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
                      <h3 className="text-xl font-bold text-gray-800 mb-4">{subject}</h3>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium text-gray-600">Mastery Level</span>
                            <span className="text-sm font-bold text-blue-600">{data.progress}%</span>
                          </div>
                          <div className="cp-meter w-full bg-gray-300 rounded-full h-2">
                            <div
                              className="cp-meter-fill bg-blue-500 h-2 rounded-full"
                              style={{ width: `${data.progress}%` }}
                            />
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">✓ {data.topicsMastered} topics mastered</p>
                        <p className="text-sm text-gray-600">Last active: {data.lastActive}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {LEADERBOARD_ENABLED && activeTab === 'leaderboard' && (
          <div id="parent-panel-leaderboard" role="tabpanel" aria-labelledby="parent-tab-leaderboard">
            <AgeGroupedLeaderboard
              studentId={selectedChild?.id || 'default'}
              studentAge={selectedChild?.age || 9}
              limit={10}
            />
          </div>
        )}

        {activeTab === 'insights' && (
          <div id="parent-panel-insights" role="tabpanel" aria-labelledby="parent-tab-insights" className="bg-white rounded-xl shadow-md p-4 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Learning Insights</h2>
            {Object.keys(studentData.subjects).length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-lg">No insights available yet.</p>
                <p className="text-sm">Complete some quizzes to see personalised learning insights.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {(() => {
                  const subjects = Object.entries(studentData.subjects)
                    .map(([name, data]) => ({ name, progress: (data as { progress: number }).progress }))
                    .sort((a, b) => b.progress - a.progress);
                  const strongest = subjects[0];
                  const weakest = subjects[subjects.length - 1];
                  
                  return (
                    <>
                      {strongest && strongest.progress > 0 && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
                          <p className="font-bold text-blue-900 mb-2">💡 Strength Area</p>
                          <p className="text-blue-800">{studentData.name} is showing excellent progress in <strong>{strongest.name}</strong> with {strongest.progress}% mastery. Consider encouraging deeper exploration with advanced topics!</p>
                        </div>
                      )}
                      {weakest && weakest.progress < strongest?.progress && (
                        <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded">
                          <p className="font-bold text-amber-900 mb-2">⚠️ Areas for Support</p>
                          <p className="text-amber-800"><strong>{weakest.name}</strong> is an area where {studentData.name} could use more focus ({weakest.progress}% mastery). Try encouraging more practice quizzes and interactive lessons.</p>
                        </div>
                      )}
                      <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded">
                        <p className="font-bold text-green-900 mb-2">🎯 Recommendation</p>
                        <p className="text-green-800">
                          {studentData.currentStreak > 0 
                            ? `Your child is maintaining a ${studentData.currentStreak}-day streak! Keep encouraging consistent learning.`
                            : 'Encourage your child to start a learning streak by completing activities daily!'
                          } Consider setting a weekly learning goal to maintain momentum.
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div id="parent-panel-reports" role="tabpanel" aria-labelledby="parent-tab-reports" className="bg-white rounded-xl shadow-md p-4 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Reports & Analysis</h2>
            {!selectedChild ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
                Select or create a child profile before generating a report.
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-gray-600">
                  Reports send limited age, quiz and mastery summaries to Google Gemini without the child's name. Generation
                  only runs when you choose a report. Review AI output before acting on it.{' '}
                  <a href="/privacy-policy" className="text-blue-700 underline">Privacy details</a>
                </p>
                {reportError && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert">{reportError}</div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => void handleGenerateReport('progress')}
                    disabled={reportLoading !== null}
                    className="min-h-14 p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-bold hover:shadow-lg transition-shadow text-left disabled:opacity-60"
                  >
                    {reportLoading === 'progress' ? 'Generating progress report…' : '📊 Generate Progress Report'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGenerateReport('learning')}
                    disabled={reportLoading !== null}
                    className="min-h-14 p-4 bg-gradient-to-r from-green-600 to-teal-700 text-white rounded-lg font-bold hover:shadow-lg transition-shadow text-left disabled:opacity-60"
                  >
                    {reportLoading === 'learning' ? 'Generating recommendations…' : '🎯 Generate Learning Recommendations'}
                  </button>
                </div>
                {progressReport && (
                  <section className="rounded-xl border border-blue-200 bg-blue-50 p-5" aria-labelledby="progress-report-heading">
                    <h3 id="progress-report-heading" className="text-lg font-bold text-blue-950 mb-3">Progress Report</h3>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800">{progressReport}</pre>
                  </section>
                )}
                {learningReport && (
                  <section className="rounded-xl border border-green-200 bg-green-50 p-5" aria-labelledby="learning-report-heading">
                    <h3 id="learning-report-heading" className="text-lg font-bold text-green-950 mb-3">Learning Recommendations</h3>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800">{learningReport}</pre>
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div id="parent-panel-settings" role="tabpanel" aria-labelledby="parent-tab-settings" className="bg-white rounded-xl shadow-md p-4 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Cog6ToothIcon className="h-6 w-6 text-purple-500" />
              Settings & Actions
            </h2>
            <div className="space-y-6">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-blue-900 mb-4">📊 Account Management</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleResetMastery}
                    className="w-full p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-bold text-left"
                  >
                    🔄 Reset Mastery Progress
                  </button>
                  <p className="text-sm text-blue-700">Resets all subject mastery scores to 0%, allowing {studentData.name} to start fresh.</p>
                </div>
              </div>

              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-orange-900 mb-4">🪙 Points & Rewards</h3>
                <div className="space-y-3">
                  <button onClick={handleResetPoints} className="w-full p-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-bold text-left">
                    💰 Reset All Points to Zero
                  </button>
                  <p className="text-sm text-orange-700">Removes all earned points. {studentData.name} will start with 0 coins.</p>
                </div>
              </div>

              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-amber-900 mb-4">🔥 Streak Management</h3>
                <div className="space-y-3">
                  <button onClick={handleResetStreak} className="w-full p-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-bold text-left">
                    🔄 Reset Streak Counter
                  </button>
                  <p className="text-sm text-amber-700">Resets the daily streak to 0 days. Useful if starting a new learning cycle.</p>
                </div>
              </div>

              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-red-900 mb-4">🗑️ Reset All Activities</h3>
                <div className="space-y-3">
                  <button 
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold flex items-center gap-2 justify-center"
                  >
                    <TrashIcon className="h-5 w-5" />
                    Reset Everything
                  </button>
                  <p className="text-sm text-red-700">⚠️ <strong>WARNING:</strong> This will completely reset {studentData.name}'s profile including all progress, points, badges, and activity. This action cannot be undone.</p>
                </div>
              </div>

              {/* Reset Confirmation Modal */}
              {showResetConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="presentation">
                  <div ref={resetDialogRef} tabIndex={-1} className="bg-white rounded-2xl shadow-2xl p-4 sm:p-8 max-w-md w-full animate-pop-in" role="alertdialog" aria-modal="true" aria-labelledby="reset-activities-title" aria-describedby="reset-activities-description">
                    <h3 id="reset-activities-title" className="text-xl font-bold text-gray-800 mb-4">⚠️ Confirm Reset</h3>
                    <p id="reset-activities-description" className="text-gray-600 mb-6">
                      Are you sure you want to reset all activities for <strong>{studentData.name}</strong>? This includes:
                    </p>
                    <ul className="list-disc list-inside text-gray-600 mb-6 space-y-2">
                      <li>All learning progress and mastery scores</li>
                      <li>All earned points and coins</li>
                      <li>Daily streak counter</li>
                      <li>All badges and unlocked items</li>
                      <li>Complete activity history</li>
                    </ul>
                    <p className="text-red-600 font-bold mb-6">This action cannot be undone!</p>
                    <div className="flex gap-4">
                      <button
                        onClick={() => setShowResetConfirm(false)}
                        className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleResetActivity}
                        className="flex-1 px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold"
                      >
                        Yes, Reset All
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ParentMonitoringDashboard;
