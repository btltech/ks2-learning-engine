import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AI_ACTIVITIES } from '../data/aiActivities';
import AiActivity from './AiActivity';

afterEach(cleanup);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('AI lesson activities on screen', () => {
  it('shows nothing for a lesson without one', () => {
    const { container } = render(<AiActivity subject="Computing" topic="Debugging programs" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('marks each card once, explains it and gives a fair score', () => {
    const activity = AI_ACTIVITIES['AI around us'];
    if (activity.kind !== 'sort') throw new Error('wrong kind');
    render(<AiActivity subject="Computing" topic="AI around us" />);
    press('A simple rule');
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. The best answer is “AI that learned from examples”.');
    press(/AI that learned from examples/);
    expect(screen.getByRole('status')).toHaveTextContent('Not quite.');
    press('Next card');
    expect(screen.getByText(activity.items[1].text)).toHaveFocus();
    activity.items.slice(1).forEach((item, index) => {
      press(activity.choices[item.answer]);
      expect(screen.getByRole('status')).toHaveTextContent('Yes!');
      press(index === activity.items.length - 2 ? 'See how I did' : 'Next card');
    });
    expect(screen.getByText('You got 5 of 6 right.')).toBeInTheDocument();
    press('Play again');
    expect(screen.getByText('Card 1 of 6')).toBeInTheDocument();
  });

  it('trains on the chosen cards and clears the old result when they change', () => {
    render(<AiActivity subject="Computing" topic="How AI learns from examples" />);
    press('Train it and test it');
    expect(screen.getByRole('status')).toHaveTextContent('got 3 of 4 right');
    fireEvent.click(screen.getByLabelText('yellow apple'));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    press('Train it and test it');
    expect(screen.getByRole('status')).toHaveTextContent('got 4 of 4 right');
  });

  it('will not train on nothing', () => {
    render(<AiActivity subject="Computing" topic="How AI learns from examples" />);
    fireEvent.click(screen.getByLabelText('red apple'));
    fireEvent.click(screen.getByLabelText('yellow banana'));
    press('Train it and test it');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByText(/cannot learn from nothing/)).toBeInTheDocument();
  });

  it('changes the prediction as groups are added', () => {
    render(<AiActivity subject="Computing" topic="Fair and unfair training data" />);
    expect(screen.getByRole('status')).toHaveTextContent('The prediction is football goals.');
    screen.getAllByRole('checkbox').slice(1).forEach((box) => fireEvent.click(box));
    expect(screen.getByRole('status')).toHaveTextContent('The prediction is a climbing frame. Every group is included.');
    expect(screen.getByText(/ask who might be left out/)).toBeInTheDocument();
  });

  it('asks for a fact check once the prompt is complete, and reads it aloud', () => {
    const onListen = vi.fn();
    render(<AiActivity subject="Computing" topic="Using AI fairly and checking it" onListen={onListen} />);
    expect(screen.queryByText(/one part of the answer is false/)).toBeNull();
    screen.getAllByRole('checkbox').forEach((box) => fireEvent.click(box));
    press(/It takes about a month/);
    expect(screen.getByText('That part is true. Look at the other one.')).toBeInTheDocument();
    press(/The Earth’s shadow/);
    expect(screen.getByText(/lunar eclipse/)).toBeInTheDocument();
    press('Read why');
    expect(onListen).toHaveBeenCalledWith([expect.stringContaining('lunar eclipse')]);
  });
});
