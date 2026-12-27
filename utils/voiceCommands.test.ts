import { describe, expect, it } from 'vitest';
import { detectCommand, parseAnswerOption } from './voiceCommands';

describe('quiz voice commands', () => {
  it.each([
    ['A', 'A'], ['answer A', 'A'], ['Answer B.', 'B'], ['answer C', 'C'], ['answer D', 'D'],
    ['option b', 'B'], ['answer be', 'B'], ['answer see', 'C'], ['dee', 'D'], ['the answer is D', 'D'],
    ["it's C", 'C'], ['I think it’s B please', 'B'], ['the second one', 'B'], ['third option', 'C'], ['fourth', 'D'],
    ['answer A no answer C', 'C'], ['um B', 'B'],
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
    ['read the question again', 'repeat'], ['last question', 'previous'], ['go back', 'previous'], ['stop', 'pause'],
    ['what comes next to the river', null], ['back to back houses', null],
  ])('hears "%s" as %s', (said, command) => { expect(detectCommand(said)).toBe(command); });
});
