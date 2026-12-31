import React, { useEffect, useId, useRef, useState } from 'react';
import {
  aiActivityWords, countVotes, fruitExplanation, getAiActivity, guessFruit, promptWords, votesSummary,
  type AiActivity as Activity, type FruitCard,
} from '../data/aiActivities';
import './PracticalActivity.css';
import './AiActivity.css';

interface AiActivityProps { subject: string; topic: string; onListen?: (texts: string[]) => void }
type Listen = AiActivityProps['onListen'];
type Of<Kind extends Activity['kind']> = Extract<Activity, { kind: Kind }>;

const ListenButton: React.FC<{ onListen: Listen; texts: string[]; label?: string }> = ({ onListen, texts, label = 'Read it to me' }) =>
  (onListen ? <button type="button" onClick={() => onListen(texts)}>{label}</button> : null);

const SortActivity: React.FC<{ activity: Of<'sort'>; onListen: Listen }> = ({ activity, onListen }) => {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const cardRef = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const item = activity.items[index];
  const total = activity.items.length;

  useEffect(() => { if (moved.current) cardRef.current?.focus(); }, [index]);

  const choose = (choice: number) => {
    if (picked !== null) return;
    setPicked(choice);
    if (choice === item.answer) setScore((value) => value + 1);
  };
  const go = (next: number) => {
    moved.current = true;
    setPicked(null);
    if (next === 0) setScore(0);
    setIndex(next);
  };

  if (!item) {
    return (
      <div>
        <p ref={cardRef} tabIndex={-1} className="ai-card"><strong>You got {score} of {total} right.</strong> {activity.end}</p>
        <button type="button" className="practical-main" onClick={() => go(0)}>Play again</button>
      </div>
    );
  }
  return (
    <div>
      {activity.facts && (
        <div className="practical-note"><strong>Fact file</strong><ul>{activity.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul></div>
      )}
      <p className="practical-small">Card {index + 1} of {total}</p>
      <p ref={cardRef} tabIndex={-1} className="ai-card">{item.text}</p>
      <ListenButton onListen={onListen} texts={[item.text]} label="Read this card" />
      <div className="ai-choices" role="group" aria-label="Your answer">
        {activity.choices.map((choice, position) => (
          <button
            key={choice}
            type="button"
            aria-pressed={picked === position}
            aria-disabled={picked !== null}
            data-result={picked === null ? undefined : position === item.answer ? 'right' : position === picked ? 'wrong' : undefined}
            onClick={() => choose(position)}
          >
            {picked !== null && position === item.answer && <span aria-hidden="true">✓ </span>}{choice}
          </button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <p className="ai-result"><strong>{picked === item.answer ? 'Yes!' : `Not quite. The best answer is “${activity.choices[item.answer]}”.`}</strong> {item.why}</p>
        )}
      </div>
      {picked !== null && (
        <>
          <ListenButton onListen={onListen} texts={[item.why]} label="Read why" />
          <button type="button" className="practical-main" onClick={() => go(index + 1)}>{index + 1 < total ? 'Next card' : 'See how I did'}</button>
        </>
      )}
    </div>
  );
};

const FRUIT_COLOURS = { red: '#D9363E', green: '#5FA83B', yellow: '#F6C321' };

const Fruit: React.FC<{ card: FruitCard }> = ({ card }) => (
  <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
    {card.label === 'apple' ? (
      <>
        <path d="M32 20C24 12 9 16 9 33c0 13 9 24 17 24 3 0 4-1 6-1s3 1 6 1c8 0 17-11 17-24 0-17-15-21-23-13Z" fill={FRUIT_COLOURS[card.colour]} stroke="#172033" strokeWidth="3" />
        <path d="M32 20c0-6 2-10 6-14" fill="none" stroke="#172033" strokeWidth="4" strokeLinecap="round" />
      </>
    ) : (
      <path d="M12 12c-4 24 14 44 42 38 3-1 3-5 0-6C36 42 26 32 22 11c-1-4-9-4-10 1Z" fill={FRUIT_COLOURS[card.colour]} stroke="#172033" strokeWidth="3" strokeLinejoin="round" />
    )}
  </svg>
);

const cardName = (card: FruitCard) => `${card.colour} ${card.label}`;

const TrainActivity: React.FC<{ activity: Of<'train'>; onListen: Listen }> = ({ activity, onListen }) => {
  const id = useId();
  const [chosen, setChosen] = useState<number[]>([0, 3]);
  const [tested, setTested] = useState<FruitCard[] | null>(null);
  const toggle = (index: number) => {
    setTested(null);
    setChosen((now) => (now.includes(index) ? now.filter((item) => item !== index) : [...now, index]));
  };
  const right = tested ? activity.tests.filter((picture) => guessFruit(tested, picture) === picture.label).length : 0;
  const next = right === activity.tests.length ? activity.win : activity.end;
  return (
    <div>
      <fieldset className="ai-picks">
        <legend>Training cards</legend>
        {activity.examples.map((card, index) => (
          <label key={cardName(card)} htmlFor={`${id}-${index}`}>
            <input id={`${id}-${index}`} type="checkbox" checked={chosen.includes(index)} onChange={() => toggle(index)} />
            <Fruit card={card} /> <span>{cardName(card)}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="practical-main" aria-disabled={chosen.length === 0} onClick={() => chosen.length > 0 && setTested(chosen.map((index) => activity.examples[index]))}>
        Train it and test it
      </button>
      {chosen.length === 0 && <p>Choose at least one card. An AI cannot learn from nothing.</p>}
      <p role="status" className="ai-score">{tested && `Your fruit finder got ${right} of ${activity.tests.length} right.`}</p>
      {tested && (
        <>
          <ul className="ai-tests">
            {activity.tests.map((picture) => {
              const guess = guessFruit(tested, picture);
              const correct = guess === picture.label;
              return (
                <li key={cardName(picture)} data-result={correct ? 'right' : 'wrong'}>
                  <Fruit card={picture} />
                  <span><strong><span aria-hidden="true">{correct ? '✓ ' : '✗ '}</span>A new {cardName(picture)}: it says “{guess}”.</strong> {fruitExplanation(tested, picture)}</span>
                </li>
              );
            })}
          </ul>
          <p>{next}</p>
          <ListenButton onListen={onListen} texts={[next]} label="Read what to do next" />
        </>
      )}
    </div>
  );
};

const VotesActivity: React.FC<{ activity: Of<'votes'>; onListen: Listen }> = ({ activity, onListen }) => {
  const id = useId();
  const [chosen, setChosen] = useState<number[]>([0]);
  const groups = activity.groups.filter((_, index) => chosen.includes(index));
  const results = countVotes(groups);
  const most = results[0]?.[1] ?? 1;
  const toggle = (index: number) => setChosen((now) => (now.includes(index) ? now.filter((item) => item !== index) : [...now, index]));
  return (
    <div>
      <fieldset className="ai-picks">
        <legend>Use votes from</legend>
        {activity.groups.map((group, index) => (
          <label key={group.name} htmlFor={`${id}-${index}`}>
            <input id={`${id}-${index}`} type="checkbox" checked={chosen.includes(index)} onChange={() => toggle(index)} />
            <span>{group.name} ({Object.values<number>(group.votes).reduce((sum, count) => sum + count, 0)} votes)</span>
          </label>
        ))}
      </fieldset>
      <p role="status" className="ai-score">{groups.length ? votesSummary(groups, activity.groups) : 'With no data, there is no prediction.'}</p>
      {groups.length > 0 && (
        <ul className="ai-votes">
          {results.map(([choice, count]) => (
            <li key={choice}><span>{choice}: {count}</span><span className="ai-bar" aria-hidden="true" style={{ width: `${(count / most) * 100}%` }} /></li>
          ))}
        </ul>
      )}
      {groups.length === activity.groups.length && (
        <>
          <p className="practical-note">{activity.end}</p>
          <ListenButton onListen={onListen} texts={[activity.end]} label="Read this part" />
        </>
      )}
    </div>
  );
};

const PromptActivity: React.FC<{ activity: Of<'prompt'>; onListen: Listen }> = ({ activity, onListen }) => {
  const id = useId();
  const [chosen, setChosen] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const { check } = activity;
  const toggle = (index: number) => {
    setPicked(null);
    setChosen((now) => (now.includes(index) ? now.filter((item) => item !== index) : [...now, index].sort()));
  };
  const answer = activity.answers[chosen.join('')];
  return (
    <div>
      <fieldset className="ai-picks">
        <legend>Parts to add</legend>
        {activity.parts.map((part, index) => (
          <label key={part.label} htmlFor={`${id}-${index}`}>
            <input id={`${id}-${index}`} type="checkbox" checked={chosen.includes(index)} onChange={() => toggle(index)} /> <span>{part.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="ai-card"><strong>Prompt:</strong> {promptWords(activity, chosen)}</p>
      <p role="status" className="ai-result"><strong>Answer:</strong> {answer}</p>
      <ListenButton onListen={onListen} texts={[answer]} label="Read the answer" />
      {chosen.length === activity.parts.length && (
        <div className="practical-check">
          <p id={`${id}-check`}><strong>{check.question}</strong></p>
          <div className="ai-choices" role="group" aria-labelledby={`${id}-check`}>
            {check.options.map((option, index) => (
              <button key={option} type="button" aria-pressed={picked === index} onClick={() => setPicked(index)}
                data-result={picked === null ? undefined : picked !== index ? undefined : index === check.answer ? 'right' : 'wrong'}>{option}</button>
            ))}
          </div>
          <p role="status">{picked !== null && (picked === check.answer ? `Yes! ${check.why}` : 'That part is true. Look at the other one.')}</p>
          {picked === check.answer && <ListenButton onListen={onListen} texts={[check.why]} label="Read why" />}
        </div>
      )}
    </div>
  );
};

/** The interactive part of an AI lesson. It runs in the browser and never talks to a live AI. */
const AiActivity: React.FC<AiActivityProps> = ({ subject, topic, onListen }) => {
  const id = useId();
  const activity = getAiActivity(subject, topic);
  if (!activity) return null;
  return (
    <section key={topic} className="sunny-guided-practice practical-activity" aria-labelledby={`${id}-title`}>
      <p className="practical-kind">Try it yourself</p>
      <h3 id={`${id}-title`}>{activity.title}</h3>
      <p>{activity.intro}</p>
      <ListenButton onListen={onListen} texts={[...aiActivityWords(activity).slice(0, 2), ...(activity.kind === 'sort' ? activity.facts ?? [] : [])]} />
      {activity.kind === 'sort' && <SortActivity activity={activity} onListen={onListen} />}
      {activity.kind === 'train' && <TrainActivity activity={activity} onListen={onListen} />}
      {activity.kind === 'votes' && <VotesActivity activity={activity} onListen={onListen} />}
      {activity.kind === 'prompt' && <PromptActivity activity={activity} onListen={onListen} />}
    </section>
  );
};

export default AiActivity;
