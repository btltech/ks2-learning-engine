/* eslint-disable no-case-declarations -- each case returns immediately; declarations are not shared. */
import { Difficulty, QuestionType, BankQuestion } from '../types';
import { CURATED_LANGUAGES, getCurriculumUnits } from './curriculumSequences';
import { applyQuestionQualityControls } from './questionQualityOverrides';
import { keepToUnit } from './unitFocus';

export type { BankQuestion };

const isCuratedLanguage = (subject: string): boolean =>
  (CURATED_LANGUAGES as readonly string[]).includes(subject);

// Normalise subject labels from imported data so they align with
// the subjects exposed in the UI (and with existing handwritten banks).
const normaliseSubject = (raw: string): string => {
  const s = raw.trim();
  switch (s) {
    case 'DT':
    case 'D T':
      return 'D&T';
    case 'RE':
    case 'RE_Ethics':
      return 'Religious Education';
    case 'Reading':
      return 'English';
    case 'PE_Skills':
      return 'PE';
    case 'German':
    case 'Spanish':
      // These are handled via the Languages flow; keep subject as Languages
      return 'Languages';
    default:
      return s;
  }
};

/** Questions written for a single lesson, loaded only with their subject. */
const loadUnitQuestions = async (subject: string): Promise<BankQuestion[]> => {
  const { getUnitQuestionSet, buildUnitQuestions, buildMoreUnitQuestions, loadMoreUnitQuestionSet } = await import('./questions/units');
  const units = [7, 8, 9, 10].flatMap((age) => getCurriculumUnits(subject, age).map((unit) => ({ ...unit, age })));
  return [
    ...buildUnitQuestions(subject, getUnitQuestionSet(subject), units),
    ...buildMoreUnitQuestions(subject, await loadMoreUnitQuestionSet(subject), units),
  ];
};

// Cache for loaded questions to prevent redundant imports
const questionCache = new Map<string, BankQuestion[]>();

// Dynamic loader for questions by subject
export const loadQuestionsForSubject = async (subject: string): Promise<BankQuestion[]> => {
  const s = normaliseSubject(subject);
  
  // Return cached questions if available
  if (questionCache.has(s)) {
    return questionCache.get(s)!;
  }

  let questions: BankQuestion[] = [];

  try {
    switch (s) {
      case 'Maths':
      case 'Math':
        const { mathsQuestions } = await import('./questions/maths');
        const { statisticsQuestions } = await import('./questions/statistics');
        const { algebraQuestions } = await import('./questions/algebra');
        const { MathsQuestions } = await import('./questions/generated/Maths');
        questions = [...mathsQuestions, ...statisticsQuestions, ...algebraQuestions, ...MathsQuestions];
        break;
      case 'English':
        const { englishQuestions } = await import('./questions/english');
        const { EnglishQuestions } = await import('./questions/generated/English');
        questions = [...englishQuestions, ...EnglishQuestions];
        break;
      case 'Science':
        const { scienceQuestions } = await import('./questions/science');
        const { ScienceQuestions } = await import('./questions/generated/Science');
        questions = [...scienceQuestions, ...ScienceQuestions];
        break;
      case 'History':
        const { historyQuestions } = await import('./questions/history');
        const { HistoryQuestions } = await import('./questions/generated/History');
        questions = [...historyQuestions, ...HistoryQuestions];
        break;
      case 'Geography':
        const { geographyQuestions } = await import('./questions/geography');
        const { GeographyQuestions } = await import('./questions/generated/Geography');
        questions = [...geographyQuestions, ...GeographyQuestions];
        break;
      case 'Art':
      case 'Art & Design':
        const { artQuestions } = await import('./questions/art');
        const { ArtandDesignQuestions } = await import('./questions/generated/ArtandDesign');
        questions = [...artQuestions, ...ArtandDesignQuestions];
        break;
      case 'Computing':
        const { computingQuestions } = await import('./questions/computing');
        const { ComputingQuestions } = await import('./questions/generated/Computing');
        questions = [...computingQuestions, ...ComputingQuestions];
        break;
      case 'Languages':
        const { languagesQuestions } = await import('./questions/languages');
        const { LanguagesQuestions } = await import('./questions/generated/Languages');
        questions = [...languagesQuestions, ...LanguagesQuestions];
        break;
      case 'Music':
        const { musicQuestions } = await import('./questions/music');
        const { MusicQuestions } = await import('./questions/generated/Music');
        questions = [...musicQuestions, ...MusicQuestions];
        break;
      case 'PE':
        const { peQuestions } = await import('./questions/pe');
        const { PhysicalEducationQuestions } = await import('./questions/generated/PhysicalEducation');
        questions = [...peQuestions, ...PhysicalEducationQuestions];
        break;
      case 'PSHE':
        const { psheQuestions } = await import('./questions/pshe');
        questions = [...psheQuestions];
        break;
      case 'D&T':
      case 'Design & Technology':
        const { dtQuestions } = await import('./questions/dt');
        const { DesignandTechnologyQuestions } = await import('./questions/generated/DesignandTechnology');
        questions = [...dtQuestions, ...DesignandTechnologyQuestions];
        break;
    }
  } catch (e) {
    console.warn(`Failed to load questions for ${s}:`, e);
  }

  // Load custom and imported questions
  try {
    const { customQuestions } = await import('./questions/custom');
    const { importedQuestions } = await import('./questions/imported');
    const { foundationQuestions } = await import('./questions/foundation');
    
    const extra = [
      ...customQuestions,
      ...foundationQuestions,
      ...importedQuestions.map(q => ({
        ...q,
        subject: normaliseSubject(q.subject),
      }))
    ].filter(q => q.subject === s || (s === 'Languages' && isCuratedLanguage(q.subject)));
    
    questions = [...questions, ...extra, ...await loadUnitQuestions(s)];
  } catch (e) {
    console.warn('Failed to load custom/imported questions:', e);
  }

  // Cache the loaded questions
  if (questions.length > 0) {
    const validQuestions = questions
      .map(applyQuestionQualityControls)
      .filter((question): question is BankQuestion => Boolean(question));
    
    if (questions.length !== validQuestions.length) {
      console.warn(`Quarantined ${questions.length - validQuestions.length} invalid or context-free questions for ${s}`);
    }
    
    questionCache.set(s, validQuestions);
    return validQuestions;
  }

  return questions;
};

// Helper function to get questions by filters
export const getQuestionsByFilters = async (
  subject: string,
  topic: string,
  age: number,
  difficulty: Difficulty,
  excludeIds: string[] = []
): Promise<BankQuestion[]> => {
  const questions = await loadQuestionsForSubject(subject);
  
  return questions.filter(q => 
    (q.subject === subject || (subject === 'Languages' && isCuratedLanguage(q.subject))) &&
    (topic === '' || q.topic === topic) &&
    q.ageGroup.includes(age) &&
    q.difficulty === difficulty &&
    !excludeIds.includes(q.id)
  );
};

// Get random questions without repetition
export const getRandomQuestions = async (
  subject: string,
  topic: string,
  age: number,
  difficulty: Difficulty,
  count: number,
  excludeIds: string[] = []
): Promise<BankQuestion[]> => {
  const available = await getQuestionsByFilters(subject, topic, age, difficulty, excludeIds);

  // If we have difficulty scores, bias selection around the target band
  // Easy:   0.25–0.45, Medium: 0.45–0.7, Hard: 0.7–1.0
  const scored = available.filter(q => typeof q.difficulty_score === 'number');
  let pool: BankQuestion[] = available;

  if (scored.length > 0) {
    let min = 0.25;
    let max = 1.0;
    if (difficulty === Difficulty.Easy) {
      min = 0.25;
      max = 0.45;
    } else if (difficulty === Difficulty.Medium) {
      min = 0.45;
      max = 0.7;
    } else if (difficulty === Difficulty.Hard) {
      min = 0.7;
      max = 1.0;
    }

    const inBand = scored.filter(q => (q.difficulty_score as number) >= min && (q.difficulty_score as number) <= max);
    // If band is too small, fall back to all scored
    pool = inBand.length >= count ? inBand : scored;
  }
  
  // Shuffle and take the required count
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);
  
  // IMPORTANT: Shuffle the options for each question so correct answer isn't always in the same position
  return selected.map(question => ({
    ...question,
    options: [...question.options].sort(() => Math.random() - 0.5)
  }));
};

const answerCanBeResolved = (question: BankQuestion): boolean => {
  const answer = String(question.correctAnswer || '').trim().toLowerCase();
  if (!answer || !Array.isArray(question.options)) return false;
  if (question.questionType === QuestionType.FillInBlank) return true;
  if (question.options.some((option) => String(option).trim().toLowerCase() === answer)) return true;
  const numeric = Number(answer);
  if (Number.isInteger(numeric) && (question.options[numeric] || question.options[numeric - 1])) return true;
  const letter = answer.match(/^([a-f])(?:[.)\s:]|$)/i);
  return Boolean(letter && question.options[letter[1].toLowerCase().charCodeAt(0) - 97]);
};

const shuffleQuestionOptions = (question: BankQuestion): BankQuestion => {
  if (question.questionType === QuestionType.TrueFalse || question.questionType === QuestionType.FillInBlank) {
    return question;
  }
  return { ...question, options: [...question.options].sort(() => Math.random() - 0.5) };
};

/**
 * Select reviewed bank questions for a published curriculum unit.
 * The topic never broadens to the whole subject. When the exact age/difficulty
 * cell is sparse, it relaxes difficulty first and age second while keeping the
 * same curriculum topic. With a lesson title, it also keeps to that lesson when
 * several lessons share the topic.
 */
export const getQuestionsForCurriculumUnit = async (
  subject: string,
  bankTopic: string,
  age: number,
  difficulty: Difficulty,
  count: number,
  excludeIds: string[] = [],
  unitTitle?: string,
): Promise<BankQuestion[]> => {
  const bankSubject = isCuratedLanguage(subject) ? 'Languages' : subject;
  const topicQuestions = (await loadQuestionsForSubject(bankSubject)).filter((question) =>
    question.topic === bankTopic &&
    answerCanBeResolved(question) &&
    new Set(question.options.map((option) => String(option).trim().toLowerCase())).size === question.options.length
  );
  const questions = keepToUnit(topicQuestions, subject, unitTitle)
    .filter((question) => !excludeIds.includes(question.id));

  const adjacentAges = [age - 1, age + 1];
  const ranked = questions
    .map((question) => {
      const exactAge = question.ageGroup.includes(age);
      const adjacentAge = question.ageGroup.some((candidateAge) => adjacentAges.includes(candidateAge));
      const exactDifficulty = question.difficulty === difficulty;
      const rank = exactAge && exactDifficulty ? 0
        : exactAge ? 1
        : adjacentAge && exactDifficulty ? 2
        : exactDifficulty ? 3
        : adjacentAge ? 4
        : 5;
      return { question, rank, random: Math.random() };
    })
    .sort((a, b) => a.rank - b.rank || a.random - b.random);

  const selected: BankQuestion[] = [];
  const seenText = new Set<string>();
  for (const { question } of ranked) {
    const normalizedText = question.question.toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenText.has(normalizedText)) continue;
    seenText.add(normalizedText);
    selected.push(shuffleQuestionOptions(question));
    if (selected.length === count) break;
  }
  return selected;
};
