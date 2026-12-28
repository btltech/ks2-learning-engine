import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getCurriculumUnits } from '../data/curriculumSequences';
import { getPracticalTask, PRACTICAL_SUBJECTS } from '../data/practicalTasks';
import { loadPracticalWork, savePracticalWork } from '../services/practicalWork';
import { switchDeviceChild } from '../utils/childDeviceData';
import { PracticalActivity } from './PracticalActivity';

const writing = getPracticalTask('Maths', 'Place value to 1,000')!;
const making = getPracticalTask('Science', 'Electricity')!;

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('practical and written activities', () => {
  it('has one for every lesson in every practical and written subject', () => {
    const units = PRACTICAL_SUBJECTS.flatMap((subject) => [7, 8, 9, 10].flatMap((age) => getCurriculumUnits(subject, age)));
    expect(units.length).toBeGreaterThan(200);
    expect(units.filter((unit) => !getPracticalTask(unit.subject, unit.title)).map((unit) => `${unit.subject}: ${unit.title}`)).toEqual([]);
    for (const unit of units) {
      const task = getPracticalTask(unit.subject, unit.title)!;
      expect(task.steps.length, unit.title).toBeGreaterThanOrEqual(2);
      expect(task.check.length, unit.title).toBeGreaterThanOrEqual(3);
      expect(task.kind === 'write' ? task.example : task.need, unit.title).toBeTruthy();
    }
  });

  it('keeps the example answer back until the child has finished', () => {
    render(<PracticalActivity subject="Maths" topic="Place value to 1,000" task={writing} />);
    expect(screen.queryByText('See one good answer')).toBeNull();
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: '407 is smaller.' } });
    fireEvent.click(screen.getByRole('button', { name: /check my work/i }));
    expect(screen.getByText('See one good answer')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 of 3 ticked');
    screen.getAllByRole('checkbox').forEach((box) => fireEvent.click(box));
    expect(screen.getByRole('status')).toHaveTextContent('show a grown-up');
  });

  it('brings back what the child wrote, and never shows it to a brother or sister', () => {
    switchDeviceChild('child-a');
    const { unmount } = render(<PracticalActivity subject="Maths" topic="Place value to 1,000" task={writing} />);
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'My own words' } });
    unmount();
    expect(loadPracticalWork('Maths', 'Place value to 1,000').text).toBe('My own words');
    switchDeviceChild('child-b');
    expect(loadPracticalWork('Maths', 'Place value to 1,000').text).toBe('');
    switchDeviceChild('child-a');
    expect(loadPracticalWork('Maths', 'Place value to 1,000').text).toBe('My own words');
  });

  it('lets a child read what they wrote before the question changed', () => {
    localStorage.setItem('ks2_practical_work', JSON.stringify({ 'Maths|Fractions, decimals and percentages': { text: '30% off the coat', finished: true, ticked: [0] } }));
    render(<PracticalActivity subject="Maths" topic="Fractions, decimals and percentages" task={writing} />);
    expect(screen.getByLabelText('Your answer')).toHaveValue('');
    expect(screen.getByText('30% off the coat')).toBeInTheDocument();
  });

  it('shows what is needed and the safety note, with no writing box, for something to make', () => {
    render(<PracticalActivity subject="Science" topic="Electricity" task={making} safetyNote="Ask an adult first." />);
    expect(screen.getByText('Ask an adult first.')).toBeInTheDocument();
    expect(screen.getByText(/You need:/)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('copes with damaged saved work and keeps only the latest sixty', () => {
    localStorage.setItem('ks2_practical_work', '{broken');
    expect(loadPracticalWork('Art', 'Sculpture').finished).toBe(false);
    for (let n = 0; n < 65; n++) savePracticalWork('Art', `Topic ${n}`, { text: '', finished: true, ticked: [] });
    expect(loadPracticalWork('Art', 'Topic 0').finished).toBe(false);
    expect(loadPracticalWork('Art', 'Topic 64').finished).toBe(true);
    expect(Object.keys(JSON.parse(localStorage.getItem('ks2_practical_work')!))).toHaveLength(60);
  });
});
