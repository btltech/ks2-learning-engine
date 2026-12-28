import { describe, expect, it } from 'vitest';
import { loadQuestionsForSubject } from '../data/questionBank';
import { say } from '../scripts/voice/say.mjs';
import { isSpellingChoice, spellAloud, spokenAnswer } from './spokenAnswers';

const receive = { question: 'Which spelling is right for the word that means “to be given something”?', options: ['receive', 'recieve', 'receeve', 'receve'] };

describe('reading spelling choices aloud', () => {
  it('spells each answer when the spellings are the choice', () => {
    expect(spokenAnswer('English', receive, 'recieve')).toBe('recieve: R, E, C, I, E, V, E');
    expect(isSpellingChoice('“We went to ___ house.”', ['their', 'there', 'they’re', 'thier'])).toBe(true);
    expect(isSpellingChoice('Which of these words is spelled correctly?', ['protein', 'protien', 'recieve', 'cieling'])).toBe(true);
  });

  it('says apostrophes and hyphens', () => {
    expect(spellAloud('don’t')).toBe('don’t: D, O, N, apostrophe, T');
  });

  it('leaves ordinary answers alone', () => {
    expect(spokenAnswer('Geography', { question: 'Which way?', options: ['East', 'West', 'South', 'North'] }, 'East')).toBe('East');
    expect(spokenAnswer('English', { question: 'Which is a noun?', options: ['dog', 'quickly', 'jump', 'happy'] }, 'dog')).toBe('dog');
    expect(isSpellingChoice('How should you check your spelling?', ['Use a dictionary', 'Guess', 'Ignore it', 'Ask the cat'])).toBe(false);
    expect(isSpellingChoice('True or False: spelling matters.', ['True', 'False'])).toBe(false);
  });

  it('spells the word that matters when whole answers sound the same', () => {
    const its = { question: 'Which sentence uses apostrophes correctly?', options: ["It's a beautiful day", 'Its a beautiful day', "Its' a beautiful day", "It's' a beautiful day"] };
    expect(its.options.map((option) => spokenAnswer('English', its, option))).toEqual([
      "It's a beautiful day\nit's: I, T, apostrophe, S", 'Its a beautiful day\nits, with no apostrophe',
      "Its' a beautiful day\nits': I, T, S, apostrophe", "It's' a beautiful day\nit's': I, T, apostrophe, S, apostrophe",
    ]);
  });

  it('names the marks when they are the only difference', () => {
    const comma = { question: 'Which has the comma in the right place?', options: ['Before bed, I read a book.', 'Before, bed I read a book.', 'Before bed I, read a book.', 'Before bed I read, a book.'] };
    expect(spokenAnswer('English', comma, comma.options[0])).toBe('Before bed, comma, I read a book.');
    const speech = { question: 'Which is punctuated correctly?', options: ['“I will go,” said Tom.', '“I will go” said Tom.', '“I will go, said Tom.”', 'I will go, “said Tom.”'] };
    expect(spokenAnswer('English', speech, speech.options[0])).toBe('open speech marks, I will go, comma, close speech marks, said Tom, full stop');
  });

  it('spells short answers in full when a space or a hyphen is the difference', () => {
    const author = { question: 'Which uses a hyphen correctly?', options: ['well-known man', 'well known-man'] };
    expect(spokenAnswer('English', author, 'well known-man')).toBe('well known-man: W, E, L, L, space, K, N, O, W, N, hyphen, M, A, N');
  });

  it('leaves no two English answers sounding the same in the whole bank', async () => {
    const alike: string[] = [];
    for (const question of await loadQuestionsForSubject('English')) {
      const said = question.options.map((option) => say(spokenAnswer('English', question, String(option))).toLowerCase());
      if (new Set(said).size < said.length) alike.push(question.id);
      const spelled = question.options.some((option, index) => said[index] !== say(String(option)).toLowerCase());
      const heard = said.map((words) => words.replace(/[^\p{L}\p{N}]/gu, ''));
      if (!spelled && new Set(heard).size < heard.length) alike.push(question.id);
    }
    expect(alike).toEqual([]);
  });
});
