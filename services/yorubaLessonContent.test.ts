import { describe, expect, it } from 'vitest';
import type { YorubaAudioEntry } from './yorubaAudio';
import { Difficulty } from '../types';
import { getReviewedLanguageQuestions, getReviewedLanguageVocabulary } from '../data/reviewedLanguageContent';
import { getCurriculumUnits } from '../data/curriculumSequences';
import { buildYorubaPackQuestions } from './geminiService';
import { getYorubaLessonEntries, shareMeaning } from './yorubaLessonContent';

const entry = (hash: string, topics: string[]): YorubaAudioEntry => ({
  text: hash,
  english: hash,
  hash: hash.padEnd(32, '0'),
  objectKey: `${hash}.mp3`,
  topics,
});

describe('Yoruba curriculum audio selection', () => {
  it('returns only recordings explicitly assigned to the selected topic', () => {
    const entries = [
      entry('greeting', ['Greetings and introductions']),
      entry('animal', ['Animals and nature']),
      entry('shared', ['Greetings and introductions', 'Speaking and presentations']),
    ];

    expect(getYorubaLessonEntries(entries, 'Greetings and introductions', 20).map(({ text }) => text))
      .toEqual(['greeting', 'shared']);
  });

  it('does not fill a lesson with unrelated recordings', () => {
    const entries = [entry('animal', ['Animals and nature'])];
    expect(getYorubaLessonEntries(entries, 'Places and directions', 20)).toEqual([]);
  });
});

describe('Yoruba quiz answers', () => {
  it.each([
    ['to eat', 'to eat'], ['family (immediate)', 'family (extended)'], ['Fourteen.', 'fourteen'], ['want / like', 'like'],
    ['listen / hear', 'to hear'], ['I like…', 'I like'], ['How are you?', 'how are things?'], ['read', 'to read'], ['honor', 'respect / honour'],
  ])('treats "%s" and "%s" as the same meaning', (first, second) => { expect(shareMeaning(first, second)).toBe(true); });

  it.each([
    ['student', 'a female student'], ['like', 'I do not like'], ['syllable example (mid tone)', 'syllable example (high tone)'],
    ['clothes', 'red clothes'], ['Good morning.', 'Good evening.'], ['', ''],
  ])('keeps "%s" and "%s" apart', (first, second) => { expect(shareMeaning(first, second)).toBe(false); });

  it('never offers two right answers, and moves the right answer around', () => {
    const topic = 'Food and preferences';
    const words = [['jẹ', 'to eat'], ['jẹun', 'to eat'], ['bí', 'like'], ['bíi', 'like'], ['ẹja', 'fish'], ['iṣu', 'yam'], ['ìrẹsì', 'rice'], ['ẹran', 'meat']]
      .map(([text, english]) => ({ ...entry(text, [topic]), english }));
    const questions = buildYorubaPackQuestions(topic, 9, Difficulty.Medium, words);
    const meaning = new Map(words.map(({ text, english }) => [text, english]));
    for (const question of questions.filter(({ correctAnswer }) => meaning.has(correctAnswer))) {
      const wanted = meaning.get(question.correctAnswer);
      expect(question.options).toHaveLength(4);
      expect(question.options.filter((option) => meaning.get(option) === wanted)).toEqual([question.correctAnswer]);
    }
    expect(new Set(questions.map((question) => question.options.indexOf(question.correctAnswer))).size).toBe(4);
  });

  it('fills a quiz of ten from a lesson with only six words', () => {
    const topic = 'Transport and road safety';
    const words = [['dúró', 'Stop!'], ['awakọ̀', 'driver'], ['kẹ̀kẹ́', 'bicycle'], ['ọkọ̀', 'car'], ['ọ̀nà', 'road'], ['ẹ̀yà ọkọ̀', 'car parts']]
      .map(([text, english]) => ({ ...entry(text, [topic]), english }));
    const questions = buildYorubaPackQuestions(topic, 9, Difficulty.Medium, words);
    expect(questions.length).toBeGreaterThanOrEqual(10);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(questions.length);
    for (const question of questions) {
      expect(new Set(question.options).size).toBe(4);
      expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
    }
  });

  it('checks the built-in language lessons the same way', () => {
    for (const language of ['Yoruba', 'Romanian']) for (const age of [7, 8, 9, 10]) for (const unit of getCurriculumUnits(language, age)) {
      const meaning = new Map(getReviewedLanguageVocabulary(language, unit.title).map(({ word, english }) => [word, english]));
      for (const question of getReviewedLanguageQuestions(language, unit.title, age)) {
        const right = question.options.filter((option) => shareMeaning(meaning.get(option), meaning.get(question.correctAnswer)));
        expect(right, question.question).toEqual([question.correctAnswer]);
        expect(question.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
