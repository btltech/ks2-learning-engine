import { describe, expect, it } from 'vitest';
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
});
