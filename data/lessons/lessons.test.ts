import { describe, expect, it } from 'vitest';
import { validateGeneratedLessonContent } from '../../services/lessonGeneration';
import { getCurriculumUnits } from '../curriculumSequences';
import { getReviewedLesson } from '../reviewedLessons';
import { getFixedLesson } from './index';

const subjects = ['Maths', 'English', 'Science', 'History', 'Geography', 'Art', 'Computing', 'Music', 'PE', 'D&T', 'PSHE', 'Religious Education'];
const units = subjects.flatMap((subject) => [7, 8, 9, 10].flatMap((age) => getCurriculumUnits(subject, age).map((unit) => ({ ...unit, age }))));

describe('fixed lessons', () => {
  it('gives every lesson except the languages its own checked wording', async () => {
    const missing = [];
    const seen = new Set<string>();
    for (const unit of units) {
      const text = await getReviewedLesson(unit.subject, unit.title, unit.age);
      if (!text) missing.push(`${unit.subject} Y${unit.yearGroup} ${unit.title}`);
      else {
        // The filter is for AI writing. These curriculum words are right in checked Year 5 science.
        const allowed: Record<string, string> = { 'Life cycles and reproduction': '"sexual"', 'Human development': '"breasts"' };
        const issues = validateGeneratedLessonContent(text).issues.filter((issue) => !allowed[unit.title] || !issue.endsWith(allowed[unit.title]));
        expect(issues, unit.title).toEqual([]);
        expect(text).toContain(unit.objective);
        seen.add(text);
      }
    }
    expect(units).toHaveLength(177);
    expect(missing).toEqual([]);
    expect(seen.size).toBe(units.length);
  });

  it('keeps every lesson complete and easy to read', async () => {
    const problems: string[] = [];
    for (const unit of units.filter(({ subject }) => subject !== 'PSHE')) {
      const lesson = (await getFixedLesson(unit.subject, unit.title, unit.age))!;
      const say = (problem: string) => problems.push(`${unit.subject} Y${unit.yearGroup} ${unit.title}: ${problem}`);
      if (lesson.words.length < 3 || lesson.words.some((word) => word.split(' — ').length !== 2)) say('words');
      if (lesson.practice.length !== 2 || lesson.practice.some((task) => !task.includes('Hint: '))) say('practice needs hints');
      const all = [...lesson.words.map((word) => `${word}.`), ...lesson.teach, ...lesson.example, ...lesson.practice, lesson.check].join(' ');
      const words = all.split(/\s+/).length;
      if (words < 130 || words > 330) say(`${words} words`);
      if (/['"]|\s{2}|\b(color|center|gray|organiz|recogniz|favorite|math)\b/.test(all)) say('straight quotes, double spaces or American spelling');
      for (const sentence of all.split(/(?<=[.!?]”?)\s+/)) if (sentence.split(' ').length > 34) say(`long sentence: ${sentence}`);
      for (const text of [...lesson.teach, ...lesson.example, ...lesson.practice, lesson.check]) if (!/[.!?”]$/.test(text)) say(`no full stop: ${text}`);
    }
    expect(problems).toEqual([]);
  });

  it('has no lesson for a language or an unknown title', async () => {
    expect(await getReviewedLesson('French', 'Greetings', 7)).toBeNull();
    expect(await getReviewedLesson('Maths', 'Not a lesson', 7)).toBeNull();
  });
});
