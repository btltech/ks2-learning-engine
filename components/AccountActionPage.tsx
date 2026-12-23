import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { firebaseAuthService } from '../services/firebaseAuthService';
import { KidButton } from './sunny/KidButton';
import { Owl } from './sunny/Owl';
import './InfoPage.css';
import './AccountActionPage.css';

type Step = 'checking' | 'ready' | 'working' | 'done' | 'bad-link';

const isBadLink = (error: any) =>
  ['auth/invalid-action-code', 'auth/expired-action-code', 'auth/user-not-found', 'auth/user-disabled'].includes(error?.code);

/** Where the "confirm your email" and "choose a new password" emails lead. */
const AccountActionPage: React.FC<{ signedIn: boolean }> = ({ signedIn }) => {
  const navigate = useNavigate();
  const params = new URLSearchParams(useLocation().search);
  const code = params.get('oobCode') || '';
  const mode = params.get('mode');
  const isReset = mode === 'resetPassword';
  const [step, setStep] = useState<Step>(!code || (!isReset && mode !== 'verifyEmail') ? 'bad-link' : isReset ? 'checking' : 'ready');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');

  const fail = (reason: unknown) => {
    if (isBadLink(reason)) return setStep('bad-link');
    setError('Something went wrong. Check your connection and try again.');
    setStep('ready');
  };

  useEffect(() => {
    if (step !== 'checking') return;
    let current = true;
    firebaseAuthService.checkPasswordResetCode(code).then(
      (address) => { if (current) { setEmail(address); setStep('ready'); } },
      (reason) => { if (current) fail(reason); },
    );
    return () => { current = false; };
  }, [step, code]);

  const run = async (action: () => Promise<void>) => {
    setError('');
    setStep('working');
    try {
      await action();
      setStep('done');
    } catch (reason) {
      fail(reason);
    }
  };

  const savePassword = (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 6) return setError('Use at least 6 characters.');
    if (/^\s|\s$/.test(password)) return setError('The password cannot start or end with a space.');
    if (password !== repeat) return setError('The two passwords are not the same.');
    void run(() => firebaseAuthService.savePasswordReset(code, password));
  };

  const goOn = signedIn && !isReset
    ? <KidButton onClick={() => navigate('/')}>Go to DemiWura</KidButton>
    : <KidButton onClick={() => navigate('/login')}>Sign in</KidButton>;

  let content: React.ReactNode;
  if (step === 'checking') {
    content = <p role="status">Checking your link…</p>;
  } else if (step === 'bad-link') {
    content = <>
      <h1>This link no longer works</h1>
      <p>{isReset
        ? 'It may have been used already, or be too old. Choose “Forgot your password?” on the sign-in page to get a new one.'
        : 'It may have been used already, or be too old. Sign in, and if you still see a reminder to verify your email, choose “Resend Email”.'}</p>
      {goOn}
    </>;
  } else if (step === 'done') {
    content = <>
      <h1>{isReset ? 'Your password is changed' : 'Your email is confirmed'}</h1>
      <p role="status">{isReset ? 'You can now sign in with your new password.' : 'Thank you. Your family account is ready.'}</p>
      {goOn}
    </>;
  } else if (isReset) {
    content = <>
      <h1>Choose a new password</h1>
      {email && <p>For <strong>{email}</strong></p>}
      <form className="account-action-form" onSubmit={savePassword}>
        <input type="email" value={email} autoComplete="username" readOnly hidden />
        <label>New password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required />
        </label>
        <label>Type it again
          <input type="password" value={repeat} onChange={(event) => setRepeat(event.target.value)} autoComplete="new-password" required />
        </label>
        <p>Use at least 6 characters.</p>
        {error && <p role="alert" className="account-action-error">{error}</p>}
        <KidButton type="submit" disabled={step === 'working'}>{step === 'working' ? 'Saving…' : 'Save my new password'}</KidButton>
      </form>
    </>;
  } else {
    content = <>
      <h1>Confirm your email</h1>
      <p>Press the button to finish setting up your family account.</p>
      {error && <p role="alert" className="account-action-error">{error}</p>}
      {/* A button, not automatic: some email services open links to check them, which would use the link up. */}
      <KidButton disabled={step === 'working'} onClick={() => void run(() => firebaseAuthService.confirmEmail(code))}>
        {step === 'working' ? 'Confirming…' : 'Confirm my email'}
      </KidButton>
    </>;
  }

  return (
    <div className="info-page info-not-found account-action">
      <Owl pose={step === 'done' ? 'hooray' : 'reading'} height={150} />
      {content}
    </div>
  );
};

export default AccountActionPage;
