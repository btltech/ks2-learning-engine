import type { UnitQuestionSet } from './build';
import { englishUnitQuestions, mathsUnitQuestions, scienceUnitQuestions } from './core';
import {
  artUnitQuestions, computingUnitQuestions, dtUnitQuestions, musicUnitQuestions, peUnitQuestions, psheUnitQuestions,
} from './creative';
import { geographyUnitQuestions, historyUnitQuestions, religiousEducationUnitQuestions } from './humanities';

export { buildMoreUnitQuestions, buildUnitQuestions } from './build';

const UNIT_QUESTIONS: Record<string, UnitQuestionSet> = {
  Maths: mathsUnitQuestions,
  English: englishUnitQuestions,
  Science: scienceUnitQuestions,
  History: historyUnitQuestions,
  Geography: geographyUnitQuestions,
  Art: artUnitQuestions,
  Computing: computingUnitQuestions,
  Music: musicUnitQuestions,
  PE: peUnitQuestions,
  'D&T': dtUnitQuestions,
  PSHE: psheUnitQuestions,
  'Religious Education': religiousEducationUnitQuestions,
};

export const getUnitQuestionSet = (subject: string): UnitQuestionSet => UNIT_QUESTIONS[subject] ?? {};

/** The larger second set, kept in one file per subject so only the chosen subject downloads. */
const MORE_QUESTIONS: Record<string, () => Promise<UnitQuestionSet>> = {
  Maths: async () => (await import('./more/maths')).mathsMoreQuestions,
  English: async () => (await import('./more/english')).englishMoreQuestions,
  Science: async () => (await import('./more/science')).scienceMoreQuestions,
  History: async () => (await import('./more/history')).historyMoreQuestions,
  Geography: async () => (await import('./more/geography')).geographyMoreQuestions,
  Art: async () => (await import('./more/art')).artMoreQuestions,
  Computing: async () => (await import('./more/computing')).computingMoreQuestions,
  Music: async () => (await import('./more/music')).musicMoreQuestions,
  PE: async () => (await import('./more/pe')).peMoreQuestions,
  'D&T': async () => (await import('./more/dt')).dtMoreQuestions,
  PSHE: async () => (await import('./more/pshe')).psheMoreQuestions,
  'Religious Education': async () => (await import('./more/religiousEducation')).religiousEducationMoreQuestions,
};

export const loadMoreUnitQuestionSet = async (subject: string): Promise<UnitQuestionSet> => MORE_QUESTIONS[subject]?.() ?? {};
