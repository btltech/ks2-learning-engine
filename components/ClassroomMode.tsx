import './ClearPathTeacher.css';
import { Owl } from './sunny/Owl';
import { AnswerShape } from './sunny/AnswerShape';
import './SunnyBitesClassroom.css';
import React, { useState, useEffect } from 'react';
import { classroomService, ClassroomSession, ClassroomStudent } from '../services/classroomService';
import { Difficulty } from '../types';
import { getLiveGameQuestions, getLiveGameTopics, type LiveGameTopic } from '../services/liveGameQuestions';
import { SUBJECTS } from '../constants';
import { resolveCorrectOptionIndex } from '../utils/choiceQuestions';

/** Pupils' age at the start of each Key Stage 2 year. */
const YEAR_GROUPS = [3, 4, 5, 6].map((year) => ({ year, age: year + 4 }));
const QUESTION_COUNTS = [5, 10, 15, 20];

interface ClassroomModeProps {
  userId: string;
  userName: string;
  isTeacher: boolean;
  onExit: () => void;
}

type ViewMode = 'menu' | 'create' | 'join' | 'waiting' | 'active' | 'results';

const ClassroomMode: React.FC<ClassroomModeProps> = ({ userId, userName, isTeacher, onExit }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('menu');
  const [session, setSession] = useState<ClassroomSession | null>(null);
  const [, setSessionCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Create session form
  const [title, setTitle] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [yearGroup, setYearGroup] = useState(0);
  const [topics, setTopics] = useState<LiveGameTopic[] | null>(null);
  const [topicsFailed, setTopicsFailed] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [questionCount, setQuestionCount] = useState(10);
  
  // A language topic belongs to one language, so its key names both.
  const topicKey = (topic: LiveGameTopic) => `${topic.subject}: ${topic.title}`;
  const topic = topics?.find((item) => topicKey(item) === selectedTopic);
  const countOptions = QUESTION_COUNTS.filter((count) => count <= (topic?.available ?? 20));
  const chosenCount = Math.min(questionCount, countOptions[countOptions.length - 1]);

  // Topics with enough checked questions for the chosen subject and year
  useEffect(() => {
    setSelectedTopic('');
    setTopics(null);
    setTopicsFailed(false);
    if (!selectedSubject || !yearGroup) return;
    let current = true;
    getLiveGameTopics(selectedSubject, yearGroup + 4, Difficulty.Medium)
      .then((found) => { if (current) setTopics(found); })
      .catch(() => { if (current) setTopicsFailed(true); });
    return () => { current = false; };
  }, [selectedSubject, yearGroup]);

  // Quiz state
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  // Delivery feedback only; joining, answer arguments and realtime handlers stay unchanged.
  const [answerDelivery, setAnswerDelivery] = useState<{ key: string; status: 'sending' | 'sent' | 'failed' } | null>(null);
  const pupilClass = isTeacher ? 'clear-path-teacher ct-classroom' : 'sunny-classroom sunny-ui';

  // Subscribe to session updates
  useEffect(() => {
    if (!session?.id) return;

    const unsubscribe = classroomService.subscribeToSession(session.id, (updatedSession) => {
      if (updatedSession) {
        setSession(updatedSession);
        
        // Update view mode based on session status
        if (updatedSession.status === 'active' && viewMode === 'waiting') {
          setViewMode('active');
        }
        if (updatedSession.status === 'completed') {
          setViewMode('results');
        }
      }
    });

    return () => unsubscribe();
  }, [session?.id, viewMode]);

  // Question timer
  useEffect(() => {
    if (viewMode !== 'active' || !session || session.status !== 'active') return;

    const timer = setInterval(() => {
      if (session.questionStartTime) {
        const elapsed = (Date.now() - session.questionStartTime) / 1000;
        const remaining = Math.max(0, session.timePerQuestion - elapsed);
        setTimeLeft(Math.ceil(remaining));

        // Auto-submit if time runs out
        if (remaining <= 0 && !hasAnswered && !isTeacher) {
          handleSubmitAnswer(-1); // Wrong answer
        }
      }
    }, 100);

    return () => clearInterval(timer);
  }, [viewMode, session, hasAnswered, isTeacher]);

  // Reset answer state on new question
  useEffect(() => {
    setSelectedAnswer(null);
    setHasAnswered(false);
    setTimeLeft(session?.timePerQuestion || 30);
  }, [session?.currentQuestionIndex, session?.timePerQuestion]);

  const handleCreateSession = async () => {
    if (!title.trim() || !topic) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const questions = await getLiveGameQuestions(topic.subject, topic.title, difficulty, yearGroup + 4, chosenCount);
      if (questions.length === 0) {
        setError('We could not get questions for this topic just now. Please try again, or choose another topic.');
        return;
      }

      const newSession = await classroomService.createSession(
        userId,
        userName,
        title,
        topic.subject,
        topic.title,
        difficulty,
        questions
      );

      setSession(newSession);
      setSessionCode(newSession.sessionCode);
      setViewMode('waiting');
    } catch (err) {
      setError('Failed to create session. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = async () => {
    if (!joinCode.trim()) {
      setError('Please enter a session code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const colors = ['#3B82F6', '#22C55E', '#EAB308', '#EC4899', '#A855F7', '#F97316'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const joinedSession = await classroomService.joinSession(
        joinCode.toUpperCase(),
        userId,
        userName,
        randomColor
      );

      if (joinedSession) {
        setSession(joinedSession);
        setViewMode('waiting');
      } else {
        setError('Session not found or no longer accepting players');
      }
    } catch (err) {
      setError('Failed to join session. Please check the code and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async () => {
    if (!session) return;
    await classroomService.startSession(session.id);
  };

  const handleNextQuestion = async () => {
    if (!session) return;
    const hasMore = await classroomService.nextQuestion(session.id);
    if (!hasMore) {
      setViewMode('results');
    }
  };

  const handleSubmitAnswer = async (answerIndex: number) => {
    if (!session || hasAnswered || isTeacher) return;

    setSelectedAnswer(answerIndex);
    setHasAnswered(true);

    const question = session.questions[session.currentQuestionIndex];
    const correctIndex = resolveCorrectOptionIndex(question);
    const isCorrect = answerIndex >= 0 && answerIndex === correctIndex;
    const timeMs = session.questionStartTime 
      ? Date.now() - session.questionStartTime 
      : 30000;

    await classroomService.submitAnswer(
      session.id,
      userId,
      session.currentQuestionIndex,
      isCorrect,
      timeMs
    );
  };

  const handleEndSession = async () => {
    if (!session) return;
    await classroomService.endSession(session.id);
    onExit();
  };

  const getLeaderboard = () => {
    if (!session) return [];
    return classroomService.getLeaderboard(session);
  };

  // Menu View
  if (viewMode === 'menu') {
    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4 flex items-center justify-center`}>
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-white text-center mb-2">{isTeacher ? "🏫 Classroom Mode" : "Live classroom"}</h1>
          {!isTeacher && <Owl pose="wave" height={100} />}
          <p className="text-white/70 text-center mb-8">
            {isTeacher ? 'Create a live quiz session for your class' : 'Join your teacher\'s quiz session'}
          </p>

          <div className="space-y-4">
            {isTeacher && (
              <button
                onClick={() => setViewMode('create')}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all flex items-center justify-center gap-3"
              >
                <span className="text-2xl">📝</span>
                Create New Session
              </button>
            )}

            <button
              onClick={() => setViewMode('join')}
              className="w-full py-4 px-6 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all flex items-center justify-center gap-3"
            >
              <span className="text-2xl">🚀</span>
              Join Session
            </button>

            <button
              onClick={onExit}
              className="w-full py-3 px-6 bg-white/20 text-white rounded-xl font-medium hover:bg-white/30 transition-all"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Create Session View
  if (viewMode === 'create') {
    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4`}>
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setViewMode('menu')}
            className="text-white/70 hover:text-white mb-4 flex items-center gap-2"
          >
            ← Back
          </button>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <h1 className="text-2xl font-bold text-white mb-6">Create Quiz Session</h1>

            {error && (
              <div className="bg-red-500/20 text-red-200 px-4 py-2 rounded-lg mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="teacher-session-title" className="text-white/80 text-sm mb-1 block">Session Title</label>
                <input id="teacher-session-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Year 5 Maths Quiz"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-1 block">Subject</label>
                <div className="grid grid-cols-2 gap-2">
                  {SUBJECTS.map((subject) => (
                    <button
                      key={subject.name}
                      aria-pressed={selectedSubject === subject.name}
                      onClick={() => setSelectedSubject(subject.name)}
                      className={`p-3 rounded-xl text-left transition-all ${
                        selectedSubject === subject.name
                          ? 'bg-white/30 ring-2 ring-white'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      <span className="text-white font-medium">{subject.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="teacher-session-year" className="text-white/80 text-sm mb-1 block">Year group</label>
                <select id="teacher-session-year"
                  value={yearGroup}
                  onChange={(e) => setYearGroup(parseInt(e.target.value))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white appearance-none cursor-pointer"
                >
                  <option value={0} className="bg-gray-800">Select a year group</option>
                  {YEAR_GROUPS.map(({ year, age }) => (
                    <option key={year} value={year} className="bg-gray-800">Year {year} (ages {age} to {age + 1})</option>
                  ))}
                </select>
              </div>

              {selectedSubject && yearGroup > 0 && (
                <div>
                  <label htmlFor="teacher-session-topic" className="text-white/80 text-sm mb-1 block">Topic</label>
                  <select id="teacher-session-topic"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    disabled={!topics?.length}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-gray-800">{topics || topicsFailed ? 'Select a topic' : 'Loading topics…'}</option>
                    {topics?.map((item) => (
                      <option key={topicKey(item)} value={topicKey(item)} className="bg-gray-800">
                        {selectedSubject === 'Languages' ? topicKey(item) : item.title}
                      </option>
                    ))}
                  </select>
                  {(topicsFailed || topics?.length === 0) && (
                    <p role="status" className="text-white/80 text-sm mt-1">
                      {topicsFailed
                        ? 'Topics could not be loaded. Check your connection, then choose the year group again.'
                        : 'There are no live quiz topics for this year group yet. Please choose another year or subject.'}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="teacher-session-difficulty" className="text-white/80 text-sm mb-1 block">Difficulty</label>
                  <select id="teacher-session-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white appearance-none cursor-pointer"
                  >
                    <option value="Easy" className="bg-gray-800">Easy</option>
                    <option value="Medium" className="bg-gray-800">Medium</option>
                    <option value="Hard" className="bg-gray-800">Hard</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="teacher-session-count" className="text-white/80 text-sm mb-1 block">Questions</label>
                  <select id="teacher-session-count"
                    value={chosenCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white appearance-none cursor-pointer"
                  >
                    {countOptions.map((count) => (
                      <option key={count} value={count} className="bg-gray-800">{count} questions</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleCreateSession}
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Session'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Join Session View
  if (viewMode === 'join') {
    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4 flex items-center justify-center`}>
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full">
          <button
            onClick={() => setViewMode('menu')}
            className="text-white/70 hover:text-white mb-4 flex items-center gap-2"
          >
            ← Back
          </button>

          {!isTeacher && <span className="sunny-class-step">Step 1</span>}
          <h1 className="text-2xl font-bold text-white mb-2 text-center">Join Session</h1>
          <p className="text-white/70 text-center mb-6">{isTeacher ? "Enter the 6-digit code from your teacher" : "Enter the 6-character code from your teacher"}</p>

          {error && (
            <div className="bg-red-500/20 text-red-200 px-4 py-2 rounded-lg mb-4 text-center">
              {error}
            </div>
          )}

          <label className={!isTeacher ? "sunny-class-code-label" : "sr-only"} htmlFor="classroom-join-code">Class code</label>
          <input
            id="classroom-join-code"
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="ABC123"
            className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white text-center text-3xl font-mono tracking-widest placeholder-white/30"
            maxLength={6}
          />

          <button
            onClick={handleJoinSession}
            disabled={loading || joinCode.length !== 6}
            className="w-full mt-4 py-4 px-6 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? 'Joining...' : 'Join'}
          </button>
        </div>
      </div>
    );
  }

  // Waiting Room View
  if (viewMode === 'waiting' && session) {
    const students: ClassroomStudent[] = Object.values(session.students || {}) as ClassroomStudent[];

    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4`}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white mb-2">{session.title}</h1>
              <div className="inline-block bg-white/20 rounded-xl px-6 py-3 mb-4">
                <p className="text-white/70 text-sm">Session Code</p>
                <p className="text-4xl font-mono font-bold text-white tracking-widest">
                  {session.sessionCode}
                </p>
              </div>
              <p className="text-white/70">
                {session.subject} • {session.topic} • {session.difficulty}
              </p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-4">
            <h2 className="text-lg font-semibold text-white mb-4">
              👥 Players ({students.length})
            </h2>
            
            {students.length === 0 ? (
              <p className="text-white/50 text-center py-8">
                Waiting for players to join...
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {students.map(student => (
                  <div
                    key={student.id}
                    className="bg-white/10 rounded-xl p-3 flex items-center gap-3"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: student.avatarColor }}
                    >
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{student.name}</p>
                      <p className="text-green-400 text-xs">● Connected</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isTeacher ? (
            <div className="flex gap-4">
              <button
                onClick={handleStartSession}
                disabled={students.length === 0}
                className="flex-1 py-4 px-6 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all disabled:opacity-50"
              >
                Start Quiz ({session.questions.length} questions)
              </button>
              <button
                onClick={handleEndSession}
                className="py-4 px-6 bg-red-500/20 text-red-200 rounded-xl font-medium hover:bg-red-500/30 transition-all"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="text-center text-white/70 py-4">
              <div className="inline-block animate-pulse">
                ⏳ Waiting for teacher to start the quiz...
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active Quiz View
  if (viewMode === 'active' && session && session.currentQuestionIndex >= 0) {
    const question = session.questions[session.currentQuestionIndex];
    const leaderboard = getLeaderboard();
    const correctAnswerIndex = resolveCorrectOptionIndex(question);

    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4`}>
        <div className={`${isTeacher ? "" : "sunny-class-active"} max-w-4xl mx-auto grid md:grid-cols-3 gap-4`}>
          {/* Main Quiz Area */}
          <div className="md:col-span-2 space-y-4">
            {/* Progress & Timer */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 flex items-center justify-between">
              <span className="text-white font-medium">
                {!isTeacher && <span className="sunny-class-step">Step 2 · </span>}Question {session.currentQuestionIndex + 1} of {session.questions.length}
              </span>
              <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                ⏱️ {timeLeft}s
              </div>
            </div>

            {/* Question */}
            <div className={`${isTeacher ? "" : "sunny-class-question"} bg-white/10 backdrop-blur-lg rounded-2xl p-6`}>
              {!isTeacher && <Owl pose="thinking" height={100} />}
              <h1 className="text-xl font-bold text-white mb-6">{question.question}</h1>

              <div className="space-y-3">
                {question.options.map((option, index) => {
                  let buttonClass = 'w-full py-4 px-6 rounded-xl text-left transition-all ';
                  
                  if (hasAnswered) {
                    if (index === correctAnswerIndex) {
                      buttonClass += 'bg-green-500 text-white';
                    } else if (index === selectedAnswer) {
                      buttonClass += 'bg-red-500 text-white';
                    } else {
                      buttonClass += 'bg-white/10 text-white/50';
                    }
                  } else {
                    buttonClass += 'bg-white/10 hover:bg-white/20 text-white';
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => {
                        const key = `${session.id}:${session.currentQuestionIndex}`;
                        setAnswerDelivery({ key, status: 'sending' });
                        void handleSubmitAnswer(index)
                          .then(() => setAnswerDelivery({ key, status: 'sent' }))
                          .catch(() => setAnswerDelivery({ key, status: 'failed' }));
                      }}
                      data-answer-state={hasAnswered ? (index === correctAnswerIndex ? 'correct' : index === selectedAnswer ? 'incorrect' : 'other') : undefined}
                      disabled={hasAnswered || isTeacher}
                      className={buttonClass}
                    >
                      {!isTeacher && <AnswerShape index={index} />}
                      <span><span className="font-mono mr-3">{String.fromCharCode(65 + index)}.</span>{option}</span>
                      {!isTeacher && hasAnswered && (index === correctAnswerIndex || index === selectedAnswer) && <span className="sunny-class-answer-label" aria-hidden="true">{index === correctAnswerIndex ? '✓ Correct answer' : '↻ Not correct'}</span>}
                    </button>
                  );
                })}
              </div>

              {!isTeacher && <>
                {hasAnswered && <p className="sunny-class-delivery" role="status">{answerDelivery?.key === `${session.id}:${session.currentQuestionIndex}` ? (answerDelivery.status === 'sent' ? '✓ Answer sent!' : answerDelivery.status === 'failed' ? 'Your answer could not be sent. Please tell your teacher.' : 'Sending your answer…') : 'The question time has ended.'}</p>}
                <p className="sunny-class-privacy">Your teacher can see submitted results. Names and scores can appear on the class leaderboard.</p>
              </>}
              {hasAnswered && session.settings.showCorrectAnswers && (
                <div className="mt-4 p-4 bg-blue-500/20 rounded-xl">
                  <p className="text-blue-200">{question.explanation}</p>
                </div>
              )}
            </div>

            {/* Teacher Controls */}
            {isTeacher && (
              <div className="flex gap-4">
                <button
                  onClick={handleNextQuestion}
                  className="flex-1 py-4 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:opacity-90 transition-all"
                >
                  {session.currentQuestionIndex < session.questions.length - 1 
                    ? 'Next Question →' 
                    : 'Show Results'}
                </button>
              </div>
            )}
          </div>

          {/* Leaderboard */}
          {session.settings.showLeaderboardDuringQuiz && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4">
              <h2 className="text-lg font-semibold text-white mb-4">🏆 Leaderboard</h2>
              <div className="space-y-2">
                {leaderboard.slice(0, 10).map((student, index) => (
                  <div
                    key={student.id}
                    className={`flex items-center gap-3 p-2 rounded-lg ${
                      student.id === userId ? 'bg-white/20' : ''
                    }`}
                  >
                    <span className="text-xl">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                    </span>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: student.avatarColor }}
                    >
                      {student.name.charAt(0)}
                    </div>
                    <span className="text-white flex-1 truncate">{student.name}</span>
                    <span className="text-yellow-400 font-bold">{student.score}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Results View
  if (viewMode === 'results' && session) {
    const leaderboard = getLeaderboard();
    const myStats = leaderboard.find(s => s.id === userId);
    const myRank = leaderboard.findIndex(s => s.id === userId) + 1;

    return (
      <div data-view={viewMode} className={`${pupilClass} min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-4`}>
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">🎉 Quiz Complete!</h1>
            <p className="text-white/70">{session.title}</p>
          </div>

          {/* Podium */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <div className="flex items-end justify-center gap-4 mb-6">
              {/* 2nd Place */}
              {leaderboard[1] && (
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-2xl font-bold"
                    style={{ backgroundColor: leaderboard[1].avatarColor }}
                  >
                    {leaderboard[1].name.charAt(0)}
                  </div>
                  <p className="text-white font-medium">{leaderboard[1].name}</p>
                  <p className="text-2xl">🥈</p>
                  <p className="text-yellow-400 font-bold">{leaderboard[1].score} pts</p>
                  <div className="w-16 h-20 bg-gray-400/30 rounded-t-lg mt-2" />
                </div>
              )}

              {/* 1st Place */}
              {leaderboard[0] && (
                <div className="text-center">
                  <div
                    className="w-20 h-20 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-yellow-400"
                    style={{ backgroundColor: leaderboard[0].avatarColor }}
                  >
                    {leaderboard[0].name.charAt(0)}
                  </div>
                  <p className="text-white font-bold text-lg">{leaderboard[0].name}</p>
                  <p className="text-3xl">🥇</p>
                  <p className="text-yellow-400 font-bold text-xl">{leaderboard[0].score} pts</p>
                  <div className="w-20 h-28 bg-yellow-500/30 rounded-t-lg mt-2" />
                </div>
              )}

              {/* 3rd Place */}
              {leaderboard[2] && (
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-2xl font-bold"
                    style={{ backgroundColor: leaderboard[2].avatarColor }}
                  >
                    {leaderboard[2].name.charAt(0)}
                  </div>
                  <p className="text-white font-medium">{leaderboard[2].name}</p>
                  <p className="text-2xl">🥉</p>
                  <p className="text-yellow-400 font-bold">{leaderboard[2].score} pts</p>
                  <div className="w-16 h-16 bg-orange-500/30 rounded-t-lg mt-2" />
                </div>
              )}
            </div>
          </div>

          {/* My Stats */}
          {!isTeacher && myStats && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Your Results</h2>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-white">#{myRank}</p>
                  <p className="text-white/70 text-sm">Rank</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-yellow-400">{myStats.score}</p>
                  <p className="text-white/70 text-sm">Points</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-400">
                    {myStats.answers.filter(a => a.correct).length}/{session.questions.length}
                  </p>
                  <p className="text-white/70 text-sm">Correct</p>
                </div>
              </div>
            </div>
          )}

          {/* Full Leaderboard */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Final Standings</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {leaderboard.map((student, index) => (
                <div
                  key={student.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    student.id === userId ? 'bg-white/20' : 'bg-white/5'
                  }`}
                >
                  <span className="text-xl w-8 text-center">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                  </span>
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: student.avatarColor }}
                  >
                    {student.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{student.name}</p>
                    <p className="text-white/50 text-sm">
                      {student.answers.filter(a => a.correct).length}/{session.questions.length} correct
                    </p>
                  </div>
                  <span className="text-yellow-400 font-bold text-lg">{student.score}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              // Leaving the results ends the lesson and deletes pupils' names and scores.
              if (isTeacher) void classroomService.endSession(session.id).catch((err) => console.error('Lesson was not deleted:', err));
              onExit();
            }}
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default ClassroomMode;
