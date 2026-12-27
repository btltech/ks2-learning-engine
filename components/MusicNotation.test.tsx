import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getCurriculumUnits } from '../data/curriculumSequences';
import MusicNotation from './MusicNotation';

describe('written music in lessons', () => {
  it('shows the note lengths, a rhythm and the stave in Notation basics', () => {
    render(<MusicNotation topic="Notation basics" />);
    expect(screen.getByText('Semibreve')).toBeTruthy();
    expect(screen.getByRole('img', { name: /four beats/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: /treble clef/ })).toBeTruthy();
  });

  it('shows written music in every year, and nothing in other lessons', () => {
    for (const age of [7, 8, 9, 10]) {
      const shown = getCurriculumUnits('Music', age).filter(({ title }) => {
        const { container, unmount } = render(<MusicNotation topic={title} />);
        const found = container.childElementCount > 0;
        unmount();
        return found;
      });
      expect(shown.length, `age ${age}`).toBeGreaterThan(0);
      expect(shown.length).toBeLessThan(3);
    }
  });
});
