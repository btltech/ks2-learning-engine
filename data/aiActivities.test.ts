import { describe, expect, it } from 'vitest';
import { AI_ACTIVITIES, aiActivityWords, countVotes, fruitExplanation, getAiActivity, guessFruit, promptWords, votesSummary, type FruitCard } from './aiActivities';
import { getCurriculumUnits } from './curriculumSequences';

const redApple: FruitCard = { colour: 'red', label: 'apple' };
const yellowApple: FruitCard = { colour: 'yellow', label: 'apple' };
const yellowBanana: FruitCard = { colour: 'yellow', label: 'banana' };
const greenBanana: FruitCard = { colour: 'green', label: 'banana' };

describe('AI lesson activities', () => {
  it('has one for each AI lesson and none for any other', () => {
    const units = [7, 8, 9, 10].flatMap((age) => getCurriculumUnits('Computing', age));
    const ai = units.filter((unit) => unit.bankTopic === 'Artificial Intelligence').map((unit) => unit.title);
    expect(ai).toHaveLength(8);
    expect(Object.keys(AI_ACTIVITIES).sort()).toEqual([...ai].sort());
    expect(units.filter((unit) => getAiActivity('Computing', unit.title))).toHaveLength(8);
    expect(getAiActivity('Maths', ai[0])).toBeUndefined();
  });

  it('gives every sorting card one listed answer and uses every choice', () => {
    for (const activity of Object.values(AI_ACTIVITIES)) {
      if (activity.kind !== 'sort') continue;
      expect(activity.items.length).toBeGreaterThanOrEqual(5);
      expect(new Set(activity.items.map((item) => item.answer))).toEqual(new Set(activity.choices.map((_, index) => index)));
      expect(new Set(activity.items.map((item) => item.text)).size).toBe(activity.items.length);
    }
  });

  it('uses proper punctuation in everything it says', () => {
    const words = Object.values(AI_ACTIVITIES).flatMap(aiActivityWords);
    expect(words.filter((text) => /["']| {2}/.test(text) || !/[.!?”]$/.test(text))).toEqual([]);
  });

  it('learns from the chosen fruit cards, as the lesson explains', () => {
    expect(guessFruit([redApple, yellowBanana], yellowApple)).toBe('not sure');
    expect(guessFruit([redApple, yellowBanana, yellowApple], yellowApple)).toBe('apple');
    expect(guessFruit([redApple, yellowBanana], greenBanana)).toBe('banana');
    expect(guessFruit([redApple], greenBanana)).toBe('apple');
    expect(fruitExplanation([redApple], greenBanana)).toContain('never seen a banana');
    expect(fruitExplanation([redApple], redApple)).toContain('every time');
  });

  it('can always be trained to get every fruit right', () => {
    const activity = AI_ACTIVITIES['How AI learns from examples'];
    if (activity.kind !== 'train') throw new Error('wrong kind');
    const score = (cards: readonly FruitCard[]) => activity.tests.filter((picture) => guessFruit(cards, picture) === picture.label).length;
    expect(score(activity.examples)).toBe(activity.tests.length);
    expect(score([activity.examples[0], activity.examples[3]])).toBeLessThan(activity.tests.length);
  });

  it('explains every wrong guess truthfully, whichever cards are chosen', () => {
    const activity = AI_ACTIVITIES['How AI learns from examples'];
    if (activity.kind !== 'train') throw new Error('wrong kind');
    for (let mask = 1; mask < 2 ** activity.examples.length; mask += 1) {
      const cards = activity.examples.filter((_, index) => mask & (2 ** index));
      for (const picture of activity.tests) {
        const guess = guessFruit(cards, picture);
        const seen = cards.some((card) => card.label === picture.label);
        if (guess !== picture.label && guess !== 'not sure') expect(seen).toBe(false);
        if (guess === 'not sure') expect(new Set(cards.map((card) => card.label)).size).toBe(2);
      }
    }
  });

  it('changes the playground prediction with the votes, and names who is missing', () => {
    const activity = AI_ACTIVITIES['Fair and unfair training data'];
    if (activity.kind !== 'votes') throw new Error('wrong kind');
    const { groups } = activity;
    expect(countVotes([groups[0]])[0][0]).toBe('football goals');
    expect(countVotes(groups)[0]).toEqual(['a climbing frame', 10]);
    expect(votesSummary([groups[0]], groups)).toContain('Missing: youngest children, book club and children who use wheelchairs.');
    for (let mask = 1; mask < 2 ** groups.length; mask += 1) {
      const [first, second] = countVotes(groups.filter((_, index) => mask & (2 ** index)));
      expect(first[1], 'no ties for first place').toBeGreaterThan(second?.[1] ?? 0);
    }
  });

  it('has an answer for every way to build the prompt', () => {
    const activity = AI_ACTIVITIES['Using AI fairly and checking it'];
    if (activity.kind !== 'prompt') throw new Error('wrong kind');
    expect(Object.keys(activity.answers).sort()).toEqual(['', '0', '01', '012', '02', '1', '12', '2']);
    expect(promptWords(activity, [])).toBe('Tell me about the Moon.');
    expect(promptWords(activity, [0, 2])).toBe('Tell me about the Moon. Explain why it seems to change shape. Use two short sentences.');
    for (const [key, answer] of Object.entries(activity.answers)) if (key.includes('2')) expect(answer.match(/\.(?=\s|$)/g)).toHaveLength(2);
  });
});
