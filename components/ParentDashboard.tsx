import './ClearPathParent.css';
import React, { useEffect, useMemo, useState } from 'react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { ParentStats } from '../types';
import { authService } from '../services/authService';
import { useUser } from '../context/UserContext';
import { generateProgressReport, generateLearningInsights } from '../services/geminiService';
import CurriculumTracking from './CurriculumTracking';
import { OwlLogo } from './sunny/OwlLogo';
import { Chip } from './sunny/Chip';
import { getLearningAge } from '../utils/schoolYear';

interface ParentDashboardProps {
  onClose: () => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ onClose }) => {
  const [stats, setStats] = useState<ParentStats | null>(null);
  const [progressReport, setProgressReport] = useState<string>('');
  const [learningInsights, setLearningInsights] = useState<string>('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const { currentChild } = useUser();
  const dialogRef = useModalAccessibility(onClose);
  const childTrend = useMemo(() => {
    const quizzes = currentChild?.quizHistory || [];
    if (quizzes.length === 0) return { avgScore: 0, trend: 'stable' as const };
    const recent = quizzes.slice(-3);
    const previous = quizzes.slice(-6, -3);
    const recentAverage = recent.reduce((sum, quiz) => sum + quiz.score, 0) / recent.length;
    const previousAverage = previous.length
      ? previous.reduce((sum, quiz) => sum + quiz.score, 0) / previous.length
      : recentAverage;
    const difference = recentAverage - previousAverage;
    return {
      avgScore: Math.round(recentAverage),
      trend: difference > 5 ? 'improving' as const : difference < -5 ? 'declining' as const : 'stable' as const,
    };
  }, [currentChild]);

  useEffect(() => {
    setStats(currentChild ? authService.getParentStats(currentChild) : null);
    setProgressReport('');
    setLearningInsights('');
  }, [currentChild]);

  const handleGenerateProgressReport = async () => {
    if (!currentChild) return;
    setIsGeneratingReport(true);
    try {
      const report = await generateProgressReport(currentChild, getLearningAge(currentChild), currentChild.name);
      setProgressReport(report);
    } catch (error) {
      console.error('Error generating progress report:', error);
      setProgressReport('Sorry, I couldn\'t generate the progress report right now. Please try again later.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleGenerateLearningInsights = async () => {
    if (!currentChild) return;
    setIsGeneratingInsights(true);
    try {
      const insights = await generateLearningInsights(
        currentChild,
        currentChild.quizHistory || [],
        getLearningAge(currentChild),
        currentChild.name,
      );
      setLearningInsights(insights);
    } catch (error) {
      console.error('Error generating learning insights:', error);
      setLearningInsights('Sorry, I couldn\'t generate learning insights right now. Please try again later.');
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  if (!currentChild || !stats) {
    return (
      <div className="clear-path-parent cp-overlay fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="presentation">
        <div ref={dialogRef} tabIndex={-1} className="cp-dialog bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8" role="dialog" aria-modal="true" aria-labelledby="parent-dashboard-empty-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="parent-dashboard-empty-title" className="text-2xl font-bold text-gray-800">No learner selected</h2>
              <p className="text-gray-600 mt-2">Link a child and select their profile to view progress reports and insights.</p>
            </div>
            <button onClick={onClose} aria-label="Close parent dashboard" className="p-2 rounded-lg hover:bg-gray-100">✕</button>
          </div>
          <button onClick={onClose} className="mt-6 w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-semibold">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="clear-path-parent cp-overlay fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="presentation">
      <div ref={dialogRef} tabIndex={-1} className="cp-dialog bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-pop-in" role="dialog" aria-modal="true" aria-labelledby="parent-dashboard-title">
        {/* Header */}
        <div className="cp-header p-6 bg-gradient-to-r from-purple-500 to-indigo-600 text-white flex justify-between items-center sticky top-0 z-10">
          <div>
            <div className="sunny-role-brand"><OwlLogo height={32} sticker /><Chip>for families</Chip></div>
            <h2 className="text-3xl font-bold flex items-center gap-2">
              <span id="parent-dashboard-title">👨‍👩‍👧 Parent Dashboard</span>
            </h2>
            <p className="opacity-90">Tracking {currentChild.name}'s progress</p>
          </div>
          <button 
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors"
            aria-label="Close parent dashboard"
          >
            ✕
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Key Metrics */}
          <div className="cp-stats grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
              <div className="text-purple-500 text-lg font-bold mb-2">Total Learning Time</div>
              <div className="text-4xl font-bold text-gray-800">
                {Math.floor(stats.totalTimeSpent / 60)}h {stats.totalTimeSpent % 60}m
              </div>
            </div>
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <div className="text-blue-500 text-lg font-bold mb-2">Quizzes Completed</div>
              <div className="text-4xl font-bold text-gray-800">{stats.quizzesTaken}</div>
            </div>
            <div className="bg-green-50 p-6 rounded-xl border border-green-100">
              <div className="text-green-500 text-lg font-bold mb-2">Average Score</div>
              <div className="text-4xl font-bold text-gray-800">{stats.averageScore}%</div>
            </div>
          </div>

          {/* MiRa Reports */}
          <p className="text-sm text-gray-600 bg-blue-50 border border-blue-100 rounded-lg p-3">
            AI reports send limited age and learning summaries to Google Gemini without the child's name. AI may make mistakes;
            review a report before acting on it. <a href="/privacy-policy" className="text-blue-700 underline">Privacy details</a>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📊 Progress Report
              </h3>
              <p className="text-gray-600 mb-4">Get a detailed report on your child's learning journey</p>
              <button
                onClick={handleGenerateProgressReport}
                disabled={isGeneratingReport}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingReport ? 'Generating...' : 'Generate Report'}
              </button>
              {progressReport && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 max-h-60 overflow-y-auto">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap">{progressReport}</pre>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                💡 Learning Insights
              </h3>
              <p className="text-gray-600 mb-4">Receive data-driven recommendations for supporting your child</p>
              <button
                onClick={handleGenerateLearningInsights}
                disabled={isGeneratingInsights}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingInsights ? 'Generating...' : 'Get Insights'}
              </button>
              {learningInsights && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200 max-h-60 overflow-y-auto">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap">{learningInsights}</pre>
                </div>
              )}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border-2 border-green-100 shadow-sm">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                💪 Strongest Subject
              </h3>
              <div className="text-2xl text-green-600 font-bold">{stats.strongestSubject}</div>
              <p className="text-gray-500 mt-2">Consistently high scores in this area.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-orange-100 shadow-sm">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                🎯 Focus Area
              </h3>
              <div className="text-2xl text-orange-600 font-bold">{stats.weakestSubject}</div>
              <p className="text-gray-500 mt-2">Recommended for extra practice.</p>
            </div>
          </div>

          {/* Time Spent Learning Per Subject */}
          {currentChild.timeSpentLearning && Object.keys(currentChild.timeSpentLearning).length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                ⏱️ Time Spent Learning (by Subject)
              </h3>
              <div className="space-y-3">
                {Object.entries(currentChild.timeSpentLearning).map(([subject, minutes]) => {
                  const minutesNum = typeof minutes === 'number' ? minutes : 0;
                  return (
                    <div key={subject} className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <span className="font-semibold text-gray-700 w-24">{subject}</span>
                        <div className="cp-meter flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                          <div
                            className="cp-meter-fill bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-300"
                            style={{
                              width: `${Math.min((minutesNum / 300) * 100, 100)}%`
                            }}
                          />
                        </div>
                      </div>
                      <span className="text-gray-600 font-bold ml-4">{Math.round(minutesNum)} min</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Weekly Progress & Goals */}
          {currentChild.weeklyProgress && (
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📅 Weekly Progress
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-600">Minutes This Week</p>
                  <p className="text-3xl font-bold text-blue-600">{currentChild.weeklyProgress.minutesLearned}</p>
                  <p className="text-xs text-gray-500 mt-1">Goal: {currentChild.weeklyGoal} mins</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <p className="text-sm text-gray-600">Quizzes This Week</p>
                  <p className="text-3xl font-bold text-purple-600">{currentChild.weeklyProgress.quizzesTaken}</p>
                  <p className="text-xs text-gray-500 mt-1">Avg: {currentChild.weeklyProgress.averageScore}%</p>
                </div>
                <div className={`p-4 rounded-lg border ${currentChild.weeklyProgress.goalMet ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
                  <p className="text-sm text-gray-600">Weekly Goal</p>
                  <p className={`text-3xl font-bold ${currentChild.weeklyProgress.goalMet ? 'text-green-600' : 'text-orange-600'}`}>
                    {currentChild.weeklyProgress.goalMet ? '✅' : `${Math.round((currentChild.weeklyProgress.minutesLearned / (currentChild.weeklyGoal || 180)) * 100)}%`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{currentChild.weeklyProgress.goalMet ? 'Goal Met!' : 'Keep going!'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Performance Trends */}
          {currentChild && (
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📈 Performance Trends
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700 font-semibold mb-2">Overall Performance</p>
                  <div className="flex items-end gap-2">
                    <div className="text-3xl font-bold text-blue-600">
                      {childTrend.avgScore}%
                    </div>
                    <div className="text-sm font-semibold mb-1" style={{
                      color: childTrend.trend === 'improving' ? '#10b981' :
                             childTrend.trend === 'declining' ? '#ef4444' : '#f59e0b'
                    }}>
                      {childTrend.trend === 'improving' ? '📈 Improving' :
                       childTrend.trend === 'declining' ? '📉 Declining' : '➡️ Stable'}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-700 font-semibold mb-2">Total Quizzes Taken</p>
                  <div className="flex items-end gap-2">
                    <div className="text-3xl font-bold text-green-600">
                      {currentChild.quizHistory?.length || 0}
                    </div>
                    <div className="text-sm text-gray-600 mb-1">
                      Streak: {currentChild.streak} days 🔥
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Curriculum Tracking */}
          {currentChild && <CurriculumTracking user={currentChild} />}

          {/* Recent Activity */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
            <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
              {stats.recentActivity.map((activity, index) => (
                <div 
                  key={index}
                  className="p-4 border-b border-gray-200 last:border-0 flex items-center justify-between hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <div>
                      <div className="font-bold text-gray-800">{activity.activity}</div>
                      <div className="text-sm text-gray-500">{activity.date}</div>
                    </div>
                  </div>
                  {activity.score && (
                    <div className={`font-bold ${
                      activity.score >= 80 ? 'text-green-600' : 
                      activity.score >= 60 ? 'text-orange-500' : 'text-red-500'
                    }`}>
                      {activity.score}%
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
