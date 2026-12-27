import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Difficulty, QuestionType } from '../types';

const { mockGenerateContent, mockGetUnitQuestions } = vi.hoisted(() => ({
  mockGenerateContent: vi.fn(),
  mockGetUnitQuestions: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ currentUser: { uid: 'test-uid', getIdToken: vi.fn().mockResolvedValue('test-token') } })),
}));

vi.mock('./cloudQuestionRepository', () => ({
  getCanonicalQuestionsForCurriculumUnit: mockGetUnitQuestions,
}));

vi.mock('./offlineManager', () => ({
  offlineManager: { checkOnlineStatus: vi.fn().mockReturnValue(true) },
}));

vi.mock('./cacheService', () => ({
  createCacheKey: vi.fn().mockReturnValue('test-key'),
  getFromCache: vi.fn().mockReturnValue(null),
  setInCache: vi.fn(),
  TTL: { LESSON: 14 * 24 * 60 * 60 * 1000 },
}));

vi.mock('./contentMonitor', () => ({ contentMonitor: { logValidationIssue: vi.fn() } }));
vi.mock('./questionTracker', () => ({
  getUsedQuestions: vi.fn().mockReturnValue([]),
  markQuestionsAsUsed: vi.fn(),
  resetUsedQuestions: vi.fn(),
}));
vi.mock('./questionPerformance', () => ({
  filterPoorlyPerformingQuestions: vi.fn((questions) => questions),
  filterSimilarQuestions: vi.fn((questions) => questions),
  getAdaptedDifficulty: vi.fn((difficulty) => difficulty),
}));

vi.mock('../data/reviewedLessons', async (original) => {
  const actual = await original<typeof import('../data/reviewedLessons')>();
  return { ...actual, getReviewedLesson: vi.fn(actual.getReviewedLesson) };
});

import { getReviewedLesson } from '../data/reviewedLessons';
import { generateLesson, generateQuiz, generateSATsQuiz, getTopicsForSubject } from './geminiService';

describe('geminiService curriculum boundaries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUnitQuestions.mockResolvedValue([]);
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      const request = JSON.parse(String(init?.body || '{}'));
      const generated = await mockGenerateContent(request);
      return new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: generated.text }] } }],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));
  });

  it('returns the fixed ordered Year 6 Maths sequence without asking AI for topics', async () => {
    const topics = await getTopicsForSubject('Maths', 10);
    expect(topics).toEqual([
      'Place value to 10,000,000',
      'Four-operation fluency',
      'Calculating with fractions and percentages',
      'Ratio and proportion',
      'Algebra',
      'Geometry and measures',
      'Statistics and averages',
    ]);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('returns reviewed PSHE questions without invoking AI', async () => {
    const questions = await generateQuiz('PSHE', 'Friendship and respect', Difficulty.Medium, 7);
    expect(questions).toHaveLength(10);
    expect(questions.every((question) => question.questionType === QuestionType.MultipleChoice)).toBe(true);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('uses the checked wording for a lesson and does not ask the AI', async () => {
    const lesson = await generateLesson('Maths', 'Place value to 1,000', Difficulty.Medium, 7);
    expect(lesson).toContain('Which is bigger, 638 or 683?');
    expect(await generateLesson('Maths', 'Place value to 1,000', Difficulty.Easy, 7)).toBe(lesson);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('generates a curriculum-grounded lesson when a unit has no checked wording', async () => {
    vi.mocked(getReviewedLesson).mockResolvedValueOnce(null);
    mockGenerateContent.mockResolvedValue({
      text: `# Learning Objective
I can explain place value in numbers to 1,000.

# Key Vocabulary
Digit means one numeral. Place means position. Value means what a digit represents.

# Teach
Each digit belongs to a column. Its column tells us how much the digit is worth in the whole number.

# Modelled Example
In 472, the 4 is worth 400 because it is in the hundreds column. The 7 is worth 70 and the 2 is worth 2.

# Guided Practice
Find the value of 6 in 361. Hint: identify its column first.

# Independent Check
Write 805 as hundreds, tens and ones.`,
    });

    const lesson = await generateLesson('Maths', 'Place value to 1,000', Difficulty.Medium, 7);
    expect(lesson).toContain('# Independent Check');
    expect(mockGenerateContent).toHaveBeenCalledWith(expect.objectContaining({
      lessonContext: expect.objectContaining({
        subject: 'Maths',
        topic: 'Place value to 1,000',
        studentAge: 7,
      }),
    }));
  });

  it('uses only the exact curriculum bank topic before filling a sparse quiz with AI', async () => {
    mockGetUnitQuestions.mockResolvedValue([{
      id: 'bank-1', subject: 'Maths', topic: 'Algebra', ageGroup: [10], difficulty: Difficulty.Easy,
      question: 'Which expression represents five more than n?',
      options: ['n + 5', '5n', 'n - 5'], correctAnswer: 'n + 5',
      questionType: QuestionType.MultipleChoice,
    }]);
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({ quiz: Array.from({ length: 5 }, (_, index) => ({
        question: `Algebra reasoning question number ${index + 1} for this published unit?`,
        options: [`Correct ${index}`, `Misconception ${index}`, `Other ${index}`],
        correctAnswer: `Correct ${index}`,
        explanation: 'Substitute the value and check both sides of the equation.',
        questionType: 'multiple-choice',
        cognitiveLevel: 'apply',
      })) }),
    });

    const questions = await generateQuiz('Maths', 'Algebra', Difficulty.Easy, 10);
    expect(mockGetUnitQuestions).toHaveBeenCalledWith('Maths', 'Algebra', 10, Difficulty.Easy, 20, [], [], 'Algebra');
    expect(questions).toHaveLength(6);
    expect(questions[0].id).toBe('bank-1');
  });

  const satsQuestion = (question: string, options: string[], correctAnswer?: string) => ({ question, options, correctAnswer, questionType: 'multiple-choice' });
  const goodSums = [3, 4, 5, 6, 7].map((n) => satsQuestion(`What is ${n} × 10?`, [`${n * 10}`, `${n}`, `${n + 10}`, `${n * 100}`], `${n * 10}`));

  // The second look: answers each question in the prompt with the option given for it.
  const secondLook = (pick: (question: string, options: string[]) => string[]) => async (request: { contents: [{ parts: [{ text: string }] }] }) => {
    const questions = request.contents[0].parts[0].text.split('QUESTIONS:\n')[1].split('\n\nFor every question')[0].split('\n\n');
    return { text: JSON.stringify({ answers: questions.map((block, index) => {
      const [question, ...options] = block.split('\n');
      const wanted = pick(question.replace(/^\d+\. /, ''), options.map((option) => option.slice(3)));
      return { number: index + 1, working: '', ...Object.fromEntries(options.map((option) => [option[0], wanted.includes(option.slice(3)) ? 'right' : 'wrong'])) };
    }) }) };
  };
  const markedAnswer = (quiz: ReturnType<typeof satsQuestion>[]) => secondLook((question) => [quiz.find((q) => q.question === question)?.correctAnswer ?? '']);

  it('drops SATs questions with a wrong, missing or invented answer', async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ quiz: [
      ...goodSums,
      satsQuestion('What is 3/8 + 5/8?', ['7/8', '1', '8/16', '2/8'], '7/8'),
      satsQuestion('What is 20 + 30?', ['50', '60'], '50'),
      satsQuestion('What is 40 + 30?', ['70', '60', '10', '80']),
    ] }) }).mockImplementationOnce(markedAnswer(goodSums));
    const questions = await generateSATsQuiz('arithmetic', 8);
    expect(questions.map((q) => q.question)).toEqual(goodSums.map((q) => q.question));
  });

  it('gives a SATs reading quiz only with the text it asks about', async () => {
    const quiz = ['Where', 'When', 'Why', 'How', 'Who'].map((word) => satsQuestion(`${word} did Ada find the map in the story?`, ['One', 'Two', 'Three', 'Four'], 'One'));
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ quiz }) });
    await expect(generateSATsQuiz('reading', 5)).rejects.toThrow('reading text is missing');

    const passage = 'Ada climbed the hill and found an old map under a stone. '.repeat(12).trim();
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ passage, quiz }) }).mockImplementationOnce(markedAnswer(quiz));
    const questions = await generateSATsQuiz('reading', 5);
    expect(questions).toHaveLength(5);
    expect(questions.every((q) => q.passage === passage)).toBe(true);
  });

  it('drops SATs questions that a second look answers differently, and never shows it the marked answers', async () => {
    const synonym = satsQuestion('Which word is a synonym of happy?', ['glad', 'joyful', 'table', 'cold'], 'glad');
    const quiz = [synonym, ...goodSums];
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ quiz }) })
      .mockImplementationOnce(secondLook((question) => question === synonym.question ? ['glad', 'joyful'] : [quiz.find((q) => q.question === question)!.correctAnswer!]));
    const questions = await generateSATsQuiz('spag', 5);
    expect(questions.map((q) => q.question)).toEqual(goodSums.map((q) => q.question));
    expect(JSON.stringify(mockGenerateContent.mock.calls[1])).not.toContain('correctAnswer');
  });

  it('asks for spares and gives the number of SATs questions the paper needs', async () => {
    const quiz = [...goodSums, ...[8, 9, 11].map((n) => satsQuestion(`What is ${n} × 10?`, [`${n * 10}`, `${n}`, `${n + 10}`, `${n * 100}`], `${n * 10}`))];
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ quiz }) }).mockImplementationOnce(markedAnswer(quiz));
    expect(await generateSATsQuiz('arithmetic', 6)).toHaveLength(6);
    expect(JSON.stringify(mockGenerateContent.mock.calls[0])).toContain('exactly 11 questions');
  });

  it('does not give a child a SATs paper that could not be checked', async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify({ quiz: goodSums }) }).mockResolvedValue({ text: '{}' });
    await expect(generateSATsQuiz('arithmetic', 5)).rejects.toThrow('Not enough checked');
    mockGenerateContent.mockReset();
  });
});
