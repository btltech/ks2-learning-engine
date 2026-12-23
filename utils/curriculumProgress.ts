import { CURATED_LANGUAGES, getCurriculumUnits } from '../data/curriculumSequences';
import type { UserProfile } from '../types';

export type StrandStatus = 'no-quiz' | 'not-started' | 'in-progress' | 'secure';
/** The score at which a quiz topic counts as secure. */
export const SECURE_SCORE = 80;

/** National Curriculum subject names, and what the app calls them. */
const APP_SUBJECTS: Record<string, readonly string[]> = {
  'Art and Design': ['Art'],
  'Design and Technology': ['D&T'],
  'Physical Education': ['PE'],
  Languages: CURATED_LANGUAGES,
};

/** Quiz topics named differently from the part of the curriculum they practise. */
const TOPIC_STRANDS: Record<string, string> = {
  'Spelling & Phonics': 'Writing - Transcription',
  Grammar: 'Writing - Vocabulary, Grammar and Punctuation',
  Punctuation: 'Writing - Vocabulary, Grammar and Punctuation',
  'Reading Comprehension': 'Reading - Comprehension',
  'Ancient Egypt': 'World History',
  Climate: 'Human and Physical Geography',
  'Design Process': 'Design',
  Structures: 'Technical Knowledge',
  Mechanisms: 'Technical Knowledge',
  Materials: 'Technical Knowledge',
  Colors: 'Skills and Techniques',
  Sculpture: 'Skills and Techniques',
};
const LANGUAGE_WORD_TOPICS = ['Greetings', 'Numbers', 'Colors', 'Family'];

const strandOf = (subject: string, bankTopic: string) => {
  if (subject !== 'Languages') return TOPIC_STRANDS[bankTopic] ?? bankTopic;
  const topic = bankTopic.split(': ').pop()!;
  return LANGUAGE_WORD_TOPICS.includes(topic) ? 'Vocabulary' : topic;
};

const plain = (text: string) => text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();

/** The app's quiz units that practise one part ("strand") of the National Curriculum. */
export function getStrandUnits(subject: string, strand: string, yearGroup: number) {
  return (APP_SUBJECTS[subject] ?? [subject]).map((name) => ({
    subject: name,
    units: getCurriculumUnits(name, yearGroup + 4)
      .filter((unit) => plain(strandOf(subject, unit.bankTopic)) === plain(strand))
      .map((unit) => unit.title),
  })).filter(({ units }) => units.length > 0);
}

/** How far a child has got with a strand, from their own quiz scores only. */
export function getStrandStatus(mastery: UserProfile['mastery'] | undefined, subject: string, strand: string, yearGroup: number): StrandStatus {
  const groups = getStrandUnits(subject, strand, yearGroup);
  if (groups.length === 0) return 'no-quiz';
  let started = false;
  for (const { subject: name, units } of groups) {
    const scores = units.map((unit) => mastery?.[name]?.[unit] ?? 0);
    if (scores.every((score) => score >= SECURE_SCORE)) return 'secure';
    if (scores.some((score) => score > 0)) started = true;
  }
  return started ? 'in-progress' : 'not-started';
}

export const STRAND_STATUS_LABELS: Record<StrandStatus, string> = {
  secure: '✓ Secure',
  'in-progress': '◐ In progress',
  'not-started': '○ Not started',
  'no-quiz': '– No quiz yet',
};

export const COVERAGE_NOTE = `This comes from quiz scores in DemiWura. A topic is secure when every quiz in it has a score of ${SECURE_SCORE}% or more. It is a guide to practice, not a teacher's assessment of each objective.`;
