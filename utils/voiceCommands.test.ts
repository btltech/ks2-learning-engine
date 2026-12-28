import { describe, expect, it } from 'vitest';
import { commandFromGuesses, detectCommand, parseAnswerOption } from './voiceCommands';

describe('quiz voice commands', () => {
  it.each([
    ['A', 'A'], ['answer A', 'A'], ['Answer B.', 'B'], ['answer C', 'C'], ['answer D', 'D'],
    ['option b', 'B'], ['answer be', 'B'], ['answer see', 'C'], ['dee', 'D'], ['the answer is D', 'D'],
    ["it's C", 'C'], ['I think it’s B please', 'B'], ['the second one', 'B'], ['third option', 'C'], ['fourth', 'D'],
    ['answer A no answer C', 'C'], ['um B', 'B'], ['A, no, C', 'C'], ['no, answer B', 'B'], ['answer A, actually the third one', 'C'], ['answer B and submit', 'B'],
  ])('hears "%s" as %s', (said, letter) => {
    expect(parseAnswerOption(said)).toBe(letter);
    expect(detectCommand(said)).toBe(`select${letter}`);
  });

  it.each([
    'what is the capital of France', 'a plant needs water', 'I can see a cat', 'read a book to me',
    'first add the tens', 'Paris', 'it is a square', 'maybe', 'I see', 'let me see', '',
  ])('does not choose an answer from "%s"', (said) => { expect(parseAnswerOption(said)).toBeNull(); });

  it.each([
    ['next question', 'next'], ['Continue.', 'next'], ['check my answer', 'submit'], ['give me a hint please', 'hint'],
    ['read the question again', 'repeat'], ['last question', 'previous'], ['go back', 'previous'], ['stop', 'stop'], ['please stop', 'stop'], ['Stop, stop!', 'stop'],
    ['stop listening please', 'stop'], ['stop reading', 'stop'], ['be quiet', 'stop'], ['pause', 'stop'], ['resume', 'repeat'], ['carry on', 'repeat'],
    ['don’t stop', null],
    ['what comes next to the river', null], ['back to back houses', null],
  ])('hears "%s" as %s', (said, command) => { expect(detectCommand(said)).toBe(command); });

  it.each([
    'not answer B', 'answer B or C', 'B or C', 'not B', 'it’s not B', 'don’t choose B', 'answer B or answer C', 'the first or the second one', 'answer B and D',
    'either A or B', 'answer B is wrong', 'answer B isn’t right', 'answer A, answer C', 'answer B D', 'answer B, no', 'it’s not A, it’s C', 'I don’t want option C', 'anything except B',
    'I think answer B maybe C', 'answer B maybe C', 'B maybe C', 'maybe C', 'answer B perhaps answer D', 'I think B but it could be C', 'answer B C', 'B versus D', 'the answer is a dog',
  ])('chooses nothing from "%s", and says so', (said) => { expect(detectCommand(said)).toBe('unclear'); });

  it('never lets a second guess choose an answer that the first guess ruled out', () => {
    expect(commandFromGuesses(['not answer B', 'answer B'])).toBe('unclear');
    expect(commandFromGuesses(['answer B', 'not answer B'])).toBe('unclear');
    expect(commandFromGuesses(['on seat', 'answer C'])).toBe('selectC');
    expect(commandFromGuesses(['the weather'])).toBeNull();
  });

  it('chooses nothing whenever two letters are named without a correction', () => {
    for (const first of ['A', 'B', 'C', 'D']) for (const second of ['B', 'C', 'D']) {
      if (first === second) continue;
      for (const between of ['maybe', 'or', 'and', 'perhaps', 'but maybe', 'or possibly', 'might be', 'could be answer', 'then', 'versus', 'hmm', '']) {
        for (const start of ['', 'answer ', 'I think answer ', 'I think it’s ']) {
          expect(detectCommand(`${start}${first} ${between} ${second}`), `${start}${first} ${between} ${second}`).toBe('unclear');
        }
      }
    }
  });

  it('does nothing when the browser’s guesses disagree', () => {
    expect(commandFromGuesses(['answer B', 'answer D'])).toBe('unclear');
    expect(commandFromGuesses(['check', 'answer C'])).toBe('unclear');
    expect(commandFromGuesses(['submit', 'don’t submit'])).toBe('unclear');
    expect(commandFromGuesses(['next', 'not next'])).toBe('unclear');
    expect(commandFromGuesses(['next', 'hint'])).toBe('unclear');
    expect(commandFromGuesses(['answer B', 'answer be', 'answer bee'])).toBe('selectB');
    expect(commandFromGuesses(['check', 'cheque'])).toBe('submit');
    expect(commandFromGuesses(['stop', 'next'])).toBe('stop');
  });

  it.each(['I’m not sure', 'not sure', 'I don’t know', 'I dunno', 'maybe', 'perhaps not', 'I might', 'no idea', 'let me think', 'I’m unsure', 'no', 'not that one', 'just a guess'])(
    'chooses and submits nothing when another guess is “%s”', (doubt) => {
      for (const said of ['answer B', 'B', 'second one', 'submit', 'next']) {
        expect(commandFromGuesses([said, doubt])).toBe('unclear');
        expect(commandFromGuesses([doubt, said])).toBe('unclear');
      }
      expect(commandFromGuesses(['stop', doubt])).toBe('stop');
      expect(commandFromGuesses(['hint', doubt])).toBe('hint');
    });

  it('still accepts a correction such as “no, answer C”', () => {
    expect(commandFromGuesses(['no answer C', 'no answer see'])).toBe('selectC');
  });
});
