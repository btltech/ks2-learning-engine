import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_LESSONS, type DemoLesson } from '../data/guestDemo';
import { useTTSEnhanced } from '../hooks/useTTSEnhanced';
import { spokenAnswer } from '../utils/spokenAnswers';
import { AnswerShape } from './sunny/AnswerShape';
import { KidButton } from './sunny/KidButton';
import { MiraFace } from './sunny/MiraFace';
import { Owl } from './sunny/Owl';
import { SubjectIcon } from './sunny/SubjectIcon';
import './GuestDemo.css';

const shuffled = <T,>(items: readonly T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

type Stage = 'choose' | 'lesson' | 'quiz' | 'done';

/** A lesson and quiz for visitors. It needs no account, and answers are not saved or sent. */
const GuestDemo: React.FC = () => {
  const navigate = useNavigate();
  const { speak, cancel, isSpeaking } = useTTSEnhanced('English');
  const [stage, setStage] = useState<Stage>('choose');
  const [lesson, setLesson] = useState<DemoLesson>(DEMO_LESSONS[0]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstView = useRef(true);

  const question = lesson.questions[index];
  const options = useMemo(() => shuffled(question.options), [question]);

  // Move keyboard and screen reader users to each new step.
  useEffect(() => {
    if (firstView.current) { firstView.current = false; return; }
    headingRef.current?.focus();
    window.scrollTo?.({ top: 0 });
  }, [stage, index, lesson]);

  const go = (next: Stage) => { cancel(); setStage(next); };
  const choose = (next: DemoLesson) => { setLesson(next); setIndex(0); setChosen(null); setScore(0); go('lesson'); };
  const answer = (option: string) => {
    if (chosen) return;
    cancel();
    setChosen(option);
    if (option === question.correct) setScore((value) => value + 1);
  };
  const next = () => {
    cancel();
    setChosen(null);
    if (index + 1 < lesson.questions.length) setIndex(index + 1);
    else setStage('done');
  };
  const listen = (texts: string[]) => { if (isSpeaking) cancel(); else void speak(texts, { recorded: true }); };
  const listenButton = (texts: string[]) => (
    <KidButton size="sm" variant="white" onClick={() => listen(texts)}>{isSpeaking ? 'Stop reading' : 'Read it to me'}</KidButton>
  );

  return (
    <div className="sunny-ui guest-demo">
      {stage === 'choose' && (
        <section aria-labelledby="demo-title">
          <div className="demo-intro">
            <Owl pose="wave" height={130} />
            <div>
              <h1 id="demo-title" ref={headingRef} tabIndex={-1}>Try a lesson</h1>
              <p>Choose one. Each has a short lesson and four questions, and takes about five minutes. You do not need an account, and your answers are not saved.</p>
            </div>
          </div>
          <ul className="demo-choices">
            {DEMO_LESSONS.map((item) => (
              <li key={item.id}>
                <button type="button" className="demo-choice" onClick={() => choose(item)}>
                  <SubjectIcon name={item.icon} size={64} />
                  <span><strong>{item.subject}</strong><span>{item.title}</span><span>{item.year}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stage === 'lesson' && (
        <section className="demo-card" aria-labelledby="demo-title">
          <p className="demo-label">{lesson.subject} · {lesson.year}</p>
          <h1 id="demo-title" ref={headingRef} tabIndex={-1}>{lesson.title}</h1>
          <ul className="demo-teach">{lesson.teach.map((line) => <li key={line}>{line}</li>)}</ul>
          <div className="demo-example"><h2>An example</h2><p>{lesson.example}</p></div>
          <div className="demo-actions">
            <KidButton size="lg" onClick={() => go('quiz')}>Try the questions</KidButton>
            {listenButton([lesson.title, ...lesson.teach, lesson.example])}
            <KidButton size="sm" variant="white" onClick={() => go('choose')}>Choose another lesson</KidButton>
          </div>
        </section>
      )}

      {stage === 'quiz' && (
        <section className="demo-card" aria-labelledby="demo-title">
          <p className="demo-label">Question {index + 1} of {lesson.questions.length}</p>
          <h1 id="demo-title" ref={headingRef} tabIndex={-1}>{question.question}</h1>
          {listenButton(chosen ? [question.explanation] : [question.question, ...options.map((option) => spokenAnswer(lesson.subject, question, option))])}
          <ul className="demo-options">
            {options.map((option, position) => {
              const state = !chosen ? undefined : option === question.correct ? 'correct' : option === chosen ? 'retry' : 'other';
              return (
                <li key={option}>
                  <button type="button" onClick={() => answer(option)} aria-disabled={Boolean(chosen)} data-state={state}>
                    <AnswerShape index={position} />
                    <span>{option}</span>
                    {state === 'correct' && <strong>✓ Correct answer</strong>}
                    {state === 'retry' && <strong>Your answer</strong>}
                  </button>
                </li>
              );
            })}
          </ul>
          <div role="status">
            {chosen && (
              <div className="demo-feedback" data-correct={chosen === question.correct}>
                <MiraFace size={64} />
                <p><strong>{chosen === question.correct ? 'Yes, that is right!' : `Not quite. The answer is: ${question.correct}`}</strong> {question.explanation}</p>
              </div>
            )}
          </div>
          {chosen && <KidButton size="lg" onClick={next}>{index + 1 < lesson.questions.length ? 'Next question' : 'See how I did'}</KidButton>}
        </section>
      )}

      {stage === 'done' && (
        <section className="demo-card" aria-labelledby="demo-title">
          <Owl pose="hooray" height={130} />
          <h1 id="demo-title" ref={headingRef} tabIndex={-1}>You got {score} out of {lesson.questions.length}</h1>
          <p>{score === lesson.questions.length ? 'Every one right. Well done!' : 'Good try. Each mistake shows you what to look at next.'}</p>
          <div className="demo-example"><h2>Now try it for real</h2><p>{lesson.activity}</p></div>
          <div className="demo-grown-ups">
            <h2>For grown-ups</h2>
            <p>A free family account opens every subject and year group. It chooses questions to suit your child, remembers what to revise and lets you follow progress. These answers have not been saved.</p>
            <div className="demo-actions">
              <KidButton size="lg" onClick={() => navigate('/login?mode=register')}>Create a free family account</KidButton>
              <KidButton size="lg" variant="white" onClick={() => go('choose')}>Try another lesson</KidButton>
              <KidButton size="sm" variant="white" onClick={() => navigate('/parent-guide')}>Read the parent guide</KidButton>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default GuestDemo;
