import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('../services/geminiService', () => ({
  generateSATsQuiz: vi.fn().mockResolvedValue(['One', 'Two'].map((answer, index) => ({
    id: `q${index}`, question: `Question ${answer}`, options: ['One', 'Two', 'Three', 'Four'], correctAnswer: answer, passage: 'Ada found a map.',
  }))),
}));

import { SATsPracticeMode } from './SATsPracticeMode';

it('shows the reading text, then marks and a percentage but no scaled score', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(<SATsPracticeMode onExit={vi.fn()} />);
  fireEvent.click(screen.getByText('English Reading'));
  fireEvent.click(screen.getByRole('button', { name: /Start Test/ }));
  expect((await screen.findByRole('region', { name: 'Reading text' })).textContent).toBe('Ada found a map.');
  fireEvent.click(screen.getByRole('button', { name: /One/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Finish Test' }));
  expect(await screen.findByText('50%')).toBeTruthy();
  expect(screen.queryByText('Scaled Score')).toBeNull();
  expect(screen.getByText(/does not give a SATs scaled score/)).toBeTruthy();
});
