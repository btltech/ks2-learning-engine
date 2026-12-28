import React, { useId, useRef, useState } from 'react';
import { practicalWords, type PracticalTask } from '../data/practicalTasks';
import { loadPracticalWork, savePracticalWork, type PracticalRecord } from '../services/practicalWork';
import './PracticalActivity.css';

interface PracticalActivityProps {
  subject: string;
  topic: string;
  task: PracticalTask;
  safetyNote?: string;
  /** Left out when the lesson's voice is not an English one. */
  onListen?: (texts: string[]) => void;
}

/** An optional activity after the lesson. The child does it, then judges it against a checklist. */
export const PracticalActivity: React.FC<PracticalActivityProps> = ({ subject, topic, task, safetyNote, onListen }) => {
  const id = useId();
  const [record, setRecord] = useState<PracticalRecord>(() => loadPracticalWork(subject, topic));
  const [saved, setSaved] = useState(true);
  const checkRef = useRef<HTMLHeadingElement>(null);
  const isWriting = task.kind === 'write';

  const update = (change: Partial<PracticalRecord>) => {
    const next = { ...record, ...change };
    setRecord(next);
    setSaved(savePracticalWork(subject, topic, next));
  };
  const finish = () => {
    update({ finished: true });
    requestAnimationFrame(() => checkRef.current?.focus());
  };
  const toggle = (index: number) => update({
    ticked: record.ticked.includes(index) ? record.ticked.filter((item) => item !== index) : [...record.ticked, index],
  });

  const ticked = task.check.filter((_, index) => record.ticked.includes(index)).length;
  const allTicked = ticked === task.check.length;

  return (
    <section className="sunny-guided-practice practical-activity" aria-labelledby={`${id}-title`}>
      <p className="practical-kind">{isWriting ? 'Write it' : 'Do it for real'} · if you want to</p>
      <h3 id={`${id}-title`}>{task.task}</h3>
      {task.need && <p><strong>You need:</strong> {task.need}.</p>}
      <ol>{task.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {safetyNote && <p className="practical-note"><strong>Stay safe:</strong> {safetyNote}</p>}
      {onListen && (
        <button type="button" onClick={() => onListen(practicalWords(task, safetyNote))}>
          Read it to me
        </button>
      )}

      {isWriting && (
        <div className="practical-writing">
          <label htmlFor={`${id}-answer`}>Your answer</label>
          <textarea
            id={`${id}-answer`}
            value={record.text}
            onChange={(event) => update({ text: event.target.value })}
            rows={6}
            maxLength={4000}
            aria-describedby={`${id}-saved`}
          />
          <p id={`${id}-saved`} className="practical-small">
            {saved ? 'Your writing is kept on this device only. You can also write on paper.' : 'This device could not save your writing. Write it on paper too.'}
          </p>
        </div>
      )}

      {record.earlier && (
        <details>
          <summary>See your answer to an earlier question</summary>
          <p className="practical-small">This activity has a new question. Here is what you wrote before.</p>
          <p className="practical-example">{record.earlier}</p>
        </details>
      )}

      {!record.finished ? (
        <button type="button" className="practical-main" onClick={finish}>I’ve finished: check my work</button>
      ) : (
        <div className="practical-check">
          <h4 ref={checkRef} tabIndex={-1}>Check your work</h4>
          <p>Tick each one that is true. If one is not, go back and improve it.</p>
          <ul>
            {task.check.map((item, index) => (
              <li key={item}>
                <label><input type="checkbox" checked={record.ticked.includes(index)} onChange={() => toggle(index)} /> <span>{item}</span></label>
              </li>
            ))}
          </ul>
          {task.example && (
            <details>
              <summary>See one good answer</summary>
              <p className="practical-example">{task.example}</p>
              <p className="practical-small">Yours can be different and still be right.</p>
            </details>
          )}
          <p role="status">
            {allTicked ? 'You ticked them all. Now show a grown-up and tell them how you did it.' : `${ticked} of ${task.check.length} ticked.`}
          </p>
        </div>
      )}
    </section>
  );
};

export default PracticalActivity;
