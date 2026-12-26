import { describe, expect, it } from 'vitest';
import { Difficulty } from '../types';
import { getCurriculumUnits } from './curriculumSequences';
import { applyQuestionQualityControls } from './questionQualityOverrides';
import { getQuestionsForCurriculumUnit } from './questionBank';
import { buildUnitQuestions, getUnitQuestionSet } from './questions/units';
import { getCloudTopicAliases } from './questionTopicAliases';
import { getReviewedQuestions } from './reviewedQuestions';
import { getUnitFocus, keepToUnit, UNIT_FOCUS_KEYS } from './unitFocus';

const SUBJECTS = ['Maths', 'English', 'Science', 'History', 'Geography', 'Art', 'Computing', 'Music', 'PE', 'PSHE', 'D&T', 'Religious Education'];
const AGES = [7, 8, 9, 10];
const allUnits = SUBJECTS.flatMap((subject) => AGES.flatMap((age) => getCurriculumUnits(subject, age).map((unit) => ({ ...unit, age }))));

describe('lesson focus', () => {
  it('only names lessons that exist', () => {
    const published = new Set(allUnits.map((unit) => `${unit.subject}|${unit.title}`));
    expect(UNIT_FOCUS_KEYS.filter((key) => !published.has(key))).toEqual([]);
    const written = SUBJECTS.flatMap((subject) => Object.keys(getUnitQuestionSet(subject)).map((title) => `${subject}|${title}`));
    expect(written.filter((key) => !published.has(key))).toEqual([]);
  });

  it('has at least ten built-in questions about every lesson', async () => {
    const short: string[] = [];
    for (const { subject, title, bankTopic, age } of allUnits) {
      const bank = await getQuestionsForCurriculumUnit(subject, bankTopic, age, Difficulty.Medium, 30, [], title);
      const total = bank.length + getReviewedQuestions(subject, title, age).length;
      if (total < 10) short.push(`${subject}: ${title} (${total})`);
    }
    expect(short).toEqual([]);
  });

  it('keeps every lesson question valid, unique and with four different answers', () => {
    const written = SUBJECTS.flatMap((subject) => buildUnitQuestions(
      subject, getUnitQuestionSet(subject), allUnits.filter((unit) => unit.subject === subject),
    ));
    expect(written.length).toBeGreaterThan(400);
    expect(new Set(written.map((question) => question.id)).size).toBe(written.length);
    expect(written.filter((question) => new Set(question.options).size !== 4).map(({ id }) => id)).toEqual([]);
    expect(written.filter((question) => !applyQuestionQualityControls(question)).map(({ id }) => id)).toEqual([]);
  });

  it('does not ask about other periods, body systems or civilisations', async () => {
    const ask = async (subject: string, title: string) => {
      const unit = allUnits.find((candidate) => candidate.subject === subject && candidate.title === title)!;
      return (await getQuestionsForCurriculumUnit(subject, unit.bankTopic, unit.age, Difficulty.Medium, 999, [], title))
        .map(({ question }) => question).join('\n');
    };
    expect(await ask('History', 'Maya civilisation')).not.toMatch(/pharaoh|mesopotamia|sumer|baghdad/i);
    expect(await ask('History', 'Roman Britain')).not.toMatch(/mammoth|longship|victorian/i);
    expect(await ask('Science', 'Human development')).not.toMatch(/molar|artery/i);
  });

  it('keeps democracy out of friendship and fire safety out of online safety', () => {
    expect(getCloudTopicAliases('PSHE', 'Friendship').join(' ')).not.toMatch(/democracy|council|laws|rights/i);
    expect(getCloudTopicAliases('PSHE', 'Citizenship').join(' ')).toMatch(/democracy/i);
    expect(getCloudTopicAliases('PSHE', 'Online Safety').join(' ')).not.toMatch(/fire/i);
    expect(getCloudTopicAliases('PSHE', 'Money').join(' ')).not.toMatch(/chores/i);
  });

  it('uses the lesson a question was written for before looking at its words', () => {
    const question = { question: 'Which Roman wall is this?', correctAnswer: 'Hadrian’s Wall' };
    expect(getUnitFocus('History', 'Roman Britain')).toBeDefined();
    expect(keepToUnit([question], 'History', 'Roman Britain')).toHaveLength(1);
    expect(keepToUnit([question], 'History', 'Maya civilisation')).toHaveLength(0);
    expect(keepToUnit([{ ...question, unit: 'Maya civilisation' }], 'History', 'Roman Britain')).toHaveLength(0);
    expect(keepToUnit([question], 'History')).toHaveLength(1);
  });
});
