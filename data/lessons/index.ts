import { getYearGroupForAge } from '../curriculumSequences';
import type { FixedLesson, SubjectLessons } from './types';

const load: Record<string, () => Promise<{ default: SubjectLessons }>> = {
  Maths: () => import('./maths'),
  English: () => import('./english'),
  Science: () => import('./science'),
  History: () => import('./history'),
  Geography: () => import('./geography'),
  Art: () => import('./art'),
  Computing: () => import('./computing'),
  Music: () => import('./music'),
  PE: () => import('./pe'),
  'D&T': () => import('./design-and-technology'),
  'Religious Education': () => import('./religious-education'),
};

const bullets = (items: readonly string[]) => items.map((item) => `* ${item}`).join('\n');

export const lessonText = (objective: string, lesson: FixedLesson): string => `# Learning Objective
${objective}

# Key Vocabulary
${bullets(lesson.words)}

# Teach
${lesson.teach.join('\n\n')}

# Modelled Example
${lesson.example.join('\n\n')}

# Guided Practice
${bullets(lesson.practice)}

# Independent Check
${lesson.check}`;

/** The checked wording for a lesson, or null when it has none. */
export const getFixedLesson = async (subject: string, title: string, age: number): Promise<FixedLesson | null> => {
  const lessons = Object.hasOwn(load, subject) ? (await load[subject]()).default : {};
  return lessons[getYearGroupForAge(age)]?.[title] ?? null;
};
