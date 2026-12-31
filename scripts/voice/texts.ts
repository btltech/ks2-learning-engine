// Every fixed text the site can read aloud in English, once each, with the name of its recording.
import { CURATED_LANGUAGES, getCurriculumUnits } from '../../data/curriculumSequences';
import { aiActivityWords, getAiActivity } from '../../data/aiActivities';
import { DEMO_LESSONS } from '../../data/guestDemo';
import { getPracticalTask, practicalWords } from '../../data/practicalTasks';
import { loadQuestionsForSubject } from '../../data/questionBank';
import { getReviewedLesson } from '../../data/reviewedLessons';
import { getReviewedQuestions } from '../../data/reviewedQuestions';
import { QuestionType } from '../../types';
import { spokenAnswer } from '../../utils/spokenAnswers';
import { CORRECT_ANSWER_WORDS, recordedWords, recordingKey } from '../../utils/recordingKey';

export const RECORDED_SUBJECTS = ['Maths', 'English', 'Science', 'History', 'Geography', 'Art', 'Computing', 'Music', 'PE', 'D&T', 'PSHE', 'Religious Education'];
const AGES = [7, 8, 9, 10];

export interface RecordedText { key: string; kind: 'lesson' | 'question' | 'answer' | 'explanation' | 'other'; subject: string; text: string }

export const collectTexts = async (): Promise<RecordedText[]> => {
  const found = new Map<string, Omit<RecordedText, 'key'>>();
  const add = (kind: RecordedText['kind'], subject: string, text?: string) => {
    const words = recordedWords(text ?? '');
    if (/[\p{L}\p{N}]|^\S{1,3}$/u.test(words) && !found.has(words)) found.set(words, { kind, subject, text: text!.trim() });
  };

  add('other', 'All', CORRECT_ANSWER_WORDS);
  for (const demo of DEMO_LESSONS) {
    [demo.title, ...demo.teach, demo.example].forEach((text) => add('lesson', demo.subject, text));
    for (const question of demo.questions) {
      add('question', demo.subject, question.question);
      question.options.forEach((option) => add('answer', demo.subject, spokenAnswer(demo.subject, question, option)));
      add('explanation', demo.subject, question.explanation);
    }
  }
  for (const subject of RECORDED_SUBJECTS) {
    const units = AGES.flatMap((age) => getCurriculumUnits(subject, age).map((unit) => ({ age, unit })));
    const topics = new Set(units.map(({ unit }) => unit.bankTopic));
    for (const { age, unit } of units) {
      add('lesson', subject, await getReviewedLesson(subject, unit.title, age) ?? undefined);
      const activity = getAiActivity(subject, unit.title);
      if (activity) aiActivityWords(activity).forEach((text) => add('other', subject, text));
      const task = getPracticalTask(subject, unit.title);
      if (task) practicalWords(task, unit.practicalNote).forEach((text) => add('other', subject, text));
    }
    const questions = [
      ...(await loadQuestionsForSubject(subject)).filter((question) => topics.has(question.topic)),
      ...units.flatMap(({ age, unit }) => getReviewedQuestions(subject, unit.title, age)),
    ];
    for (const question of questions) {
      add('question', subject, question.question);
      if (question.questionType !== QuestionType.TrueFalse) question.options.forEach((option) => add('answer', subject, spokenAnswer(subject, question, String(option))));
      add('answer', subject, String(question.correctAnswer));
      add('explanation', subject, question.explanation);
    }
  }
  if ((CURATED_LANGUAGES as readonly string[]).some((language) => RECORDED_SUBJECTS.includes(language))) throw new Error('Recordings are English only');
  return Promise.all([...found].map(async ([words, entry]) => ({ key: await recordingKey(words), ...entry })));
};
