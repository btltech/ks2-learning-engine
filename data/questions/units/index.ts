import type { UnitQuestionSet } from './build';
import { englishUnitQuestions, mathsUnitQuestions, scienceUnitQuestions } from './core';
import {
  artUnitQuestions, computingUnitQuestions, dtUnitQuestions, musicUnitQuestions, peUnitQuestions, psheUnitQuestions,
} from './creative';
import { geographyUnitQuestions, historyUnitQuestions, religiousEducationUnitQuestions } from './humanities';

export { buildUnitQuestions } from './build';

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
