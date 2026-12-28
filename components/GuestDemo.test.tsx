import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_LESSONS } from '../data/guestDemo';
import GuestDemo from './GuestDemo';

const speak = vi.hoisted(() => vi.fn());
vi.mock('../hooks/useTTSEnhanced', () => ({ useTTSEnhanced: () => ({ speak, cancel: vi.fn(), isSpeaking: false }) }));

const Location = () => { const { pathname, search } = useLocation(); return <p data-testid="route">{pathname}{search}</p>; };
const open = () => render(<MemoryRouter initialEntries={['/try']}><GuestDemo /><Location /></MemoryRouter>);

beforeEach(() => { localStorage.clear(); vi.stubGlobal('fetch', vi.fn()); vi.stubGlobal('scrollTo', vi.fn()); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('lesson for visitors', () => {
  it('has four sound questions in every lesson', () => {
    for (const lesson of DEMO_LESSONS) {
      expect(lesson.questions).toHaveLength(4);
      for (const { options, correct } of lesson.questions) {
        expect(new Set(options).size).toBe(4);
        expect(options).toContain(correct);
      }
    }
  });

  it('spells answers that sound the same, as the full quiz does', () => {
    const lesson = DEMO_LESSONS.find(({ subject }) => subject === 'English')!;
    const [first] = lesson.questions;
    (lesson.questions as unknown[])[0] = { ...first, question: 'Which word means “listen”?', options: ['hear', 'here', 'heer', 'hare'], correct: 'hear' };
    try {
      open();
      fireEvent.click(screen.getByRole('button', { name: new RegExp(lesson.title) }));
      fireEvent.click(screen.getByRole('button', { name: 'Try the questions' }));
      fireEvent.click(screen.getByRole('button', { name: 'Read it to me' }));
      expect(speak).toHaveBeenLastCalledWith(expect.arrayContaining(['Which word means “listen”?', 'hear: H, E, A, R', 'here: H, E, R, E']), { recorded: true });
    } finally {
      (lesson.questions as unknown[])[0] = first;
    }
  });

  it.each(DEMO_LESSONS.map((lesson) => [lesson.subject, lesson] as const))('runs %s from start to finish without saving or sending anything', (_, lesson) => {
    open();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(lesson.title) }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Try the questions' }));
    lesson.questions.forEach((question, index) => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(question.question);
      const answer = index === 0 ? question.options.find((option) => option !== question.correct)! : question.correct;
      fireEvent.click(screen.getByRole('button', { name: answer }));
      expect(screen.getByRole('status')).toHaveTextContent(index === 0 ? 'Not quite' : 'that is right');
      expect(screen.getByRole('status')).toHaveTextContent(question.explanation);
      fireEvent.click(screen.getByRole('button', { name: index === 3 ? 'See how I did' : 'Next question' }));
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('You got 3 out of 4');
    expect(localStorage).toHaveLength(0);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Create a free family account' }));
    expect(screen.getByTestId('route')).toHaveTextContent('/login?mode=register');
  });

  it('counts only the first answer to a question', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: /Finding a fraction/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Try the questions' }));
    fireEvent.click(screen.getByRole('button', { name: '80' }));
    fireEvent.click(screen.getByRole('button', { name: /^5/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Not quite');
  });
});
