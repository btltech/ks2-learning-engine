import { CURATED_LANGUAGES, getCurriculumUnits, type CurriculumUnit } from '../data/curriculumSequences';
import { getQuestionsForCurriculumUnit } from '../data/questionBank';
import { getReviewedLanguageQuestions } from '../data/reviewedLanguageContent';
import { getReviewedQuestions } from '../data/reviewedQuestions';
import type { Difficulty, QuizQuestion } from '../types';
import { onlyChoiceQuestions } from '../utils/choiceQuestions';
import { filterPoorlyPerformingQuestions } from './questionPerformance';

/** Live games use the checked question bank only: they never wait for, or show, AI-written questions. */
export const MIN_GAME_QUESTIONS = 5;

export interface LiveGameTopic {
  subject: string;
  title: string;
  /** How many checked questions with answer buttons the topic has. */
  available: number;
}

const wording = (question: QuizQuestion) => question.question.toLowerCase().replace(/\s+/g, ' ').trim();

const withoutRepeats = (questions: QuizQuestion[]): QuizQuestion[] => {
  const seen = new Set<string>();
  return questions.filter((question) => {
    const text = wording(question);
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
};

const shuffled = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** Every playable question for a topic, the best match for the age and difficulty first. */
const loadTopicQuestions = async (
  subject: string, unit: CurriculumUnit, age: number, difficulty: Difficulty,
): Promise<QuizQuestion[]> => {
  const reviewed = [
    ...getReviewedQuestions(subject, unit.title, age),
    ...getReviewedLanguageQuestions(subject, unit.title, age),
  ];
  const bank = await getQuestionsForCurriculumUnit(subject, unit.bankTopic, age, difficulty, Number.MAX_SAFE_INTEGER, [], unit.title);
  return withoutRepeats(filterPoorlyPerformingQuestions(onlyChoiceQuestions([...shuffled(reviewed), ...bank])));
};

/** The topics a year group can play in a subject. "Languages" covers every language. */
export const getLiveGameTopics = async (subject: string, age: number, difficulty: Difficulty): Promise<LiveGameTopic[]> => {
  const subjects = subject === 'Languages' ? [...CURATED_LANGUAGES] : [subject];
  const topics = await Promise.all(subjects.flatMap((name) => getCurriculumUnits(name, age).map(async (unit) => ({
    subject: name,
    title: unit.title,
    available: (await loadTopicQuestions(name, unit, age, difficulty)).length,
  }))));
  return topics.filter((topic) => topic.available >= MIN_GAME_QUESTIONS);
};

export const getLiveGameQuestions = async (
  subject: string, topic: string, difficulty: Difficulty, age: number, count: number,
): Promise<QuizQuestion[]> => {
  const unit = getCurriculumUnits(subject, age).find(({ title }) => title === topic);
  return unit ? (await loadTopicQuestions(subject, unit, age, difficulty)).slice(0, count) : [];
};

/** A spread of questions across all of the year group's topics in a subject. */
export const getMixedGameQuestions = async (
  subject: string, difficulty: Difficulty, age: number, count: number,
): Promise<QuizQuestion[]> => {
  const units = shuffled(getCurriculumUnits(subject, age));
  const pools = await Promise.all(units.map((unit) => loadTopicQuestions(subject, unit, age, difficulty)));
  const picked: QuizQuestion[] = [];
  const deepest = Math.max(0, ...pools.map((pool) => pool.length));
  for (let round = 0; round < deepest; round++) {
    for (const pool of pools) if (pool[round]) picked.push(pool[round]);
  }
  return shuffled(withoutRepeats(picked).slice(0, count));
};
