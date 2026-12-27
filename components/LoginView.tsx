import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { firebaseAuthService } from '../services/firebaseAuthService';
import { UserProfile } from '../types';
import { TurnstileWidget } from './TurnstileWidget';
import { Owl } from './sunny/Owl';
import { SpeechBubble } from './sunny/SpeechBubble';
import { Sparkle } from './sunny/Sparkle';
import './SignIn.css';

interface LoginViewProps {
  onLogin: (user: UserProfile) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [searchParams] = useSearchParams();
  const { key: navigationKey } = useLocation();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>(initialMode);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('');
  const [verificationEmailSent, setVerificationEmailSent] = useState(true);
  const [loginAs, setLoginAs] = useState<'parent' | 'child'>('parent');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const role = 'parent' as const;
  const [age, setAge] = useState<number>(9);
  const [parentCode, setParentCode] = useState('');
  const [pin, setPin] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState<string>(
    ((import.meta as any).env?.VITE_TURNSTILE_SITE_KEY as string) || ''
  );

  // Header links can change the form while /login is already mounted.
  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'register') setLoginAs('parent');
  }, [initialMode, navigationKey]);

  // Check if user is already logged in
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const existingUser = await firebaseAuthService.getCurrentUser();
        if (existingUser) {
          onLogin(existingUser);
        }
      } catch (err) {
        console.error('Error checking existing session:', err);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkExistingSession();
  }, [onLogin]);

  // Handle ?verified=true redirect from Firebase email verification link
  useEffect(() => {
    if (searchParams.get('verified') === 'true') {
      setSuccessMessage('Your email has been verified! Please sign in to continue.');
    }
  }, []);

  // Fetch runtime config (lets Cloudflare enable Turnstile without rebuilding the frontend bundle)
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const resp = await fetch('/api/public-config');
        const data = await resp.json().catch(() => ({}));
        if (cancelled) return;
        if (resp.ok && typeof data?.turnstileSiteKey === 'string') {
          setTurnstileSiteKey(data.turnstileSiteKey);
        }
      } catch {
        // ignore
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const hasEdgeWhitespace = (value: string): boolean => {
    // Leading/trailing whitespace in passwords is almost always accidental,
    // and causes users to be unable to log back in later.
    return /^\s|\s$/.test(value);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await firebaseAuthService.sendPasswordReset(email);
      setSuccessMessage('If an account uses that email address, a reset link is on its way. Check your inbox (and spam folder).');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChildStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    // Basic client-side validation (server validates too)
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!parentCode.trim() || parentCode.trim().length !== 6) {
      setError('Parent code must be exactly 6 characters.');
      return;
    }
    if (!pin.trim() || !/^[0-9]{4,6}$/.test(pin.trim())) {
      setError('Please enter a 4 to 6 digit PIN.');
      return;
    }
    if (turnstileSiteKey && !turnstileToken) {
      setError('Please complete the CAPTCHA.');
      return;
    }

    setLoading(true);
    try {
      // Clear any cached user data before child login to prevent showing wrong child's profile
      localStorage.removeItem('ks2_user');
      
      const user = await firebaseAuthService.loginChildWithParentCode({
        parentCode,
        name,
        age,
        pin,
        turnstileToken,
      });
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Unable to start. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailInput = email.trim();

    // Validation
    if (!emailInput || !validateEmail(emailInput)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (hasEdgeWhitespace(password)) {
      setError("Password can't start or end with a space.");
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your name.');
        return;
      }
      if (hasEdgeWhitespace(confirmPassword)) {
        setError("Confirm password can't start or end with a space.");
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        // A new account cannot reuse the previous account's cached profile.
        localStorage.removeItem('ks2_user');
        // Register new user with Firebase Auth
        const registered = await firebaseAuthService.register(
          emailInput,
          password,
          name,
          role,
          undefined
        );
        // Sign out immediately — user must verify email before entering the app
        await firebaseAuthService.logout().catch(() => {});
        setVerificationEmailSent(registered.verificationEmailSent);
        setPendingVerificationEmail(emailInput);
        setMode('verify');
      } else {
        // Login existing user
        const user = await firebaseAuthService.login(emailInput, password);
        onLogin(user);
      }
    } catch (err: any) {
      console.error('Auth failed:', err);
      // Friendly error messages
      if (err.message?.includes('auth/email-already-in-use')) {
        setError('This email is already registered. Try logging in instead.');
      } else if (err.message?.includes('auth/wrong-password') || err.message?.includes('auth/user-not-found')) {
        setError('Invalid email or password. Please try again (or use “Forgot your password?”).');
      } else if (err.message?.includes('auth/invalid-credential')) {
        setError('Invalid email or password. Please try again (or use “Forgot your password?”).');
      } else if (err.message?.includes('auth/too-many-requests')) {
        setError('Too many login attempts. Please wait a few minutes before trying again.');
      } else if (err.message?.includes('auth/network-request-failed')) {
        setError('Unable to reach the login service. Check your connection and try again.');
      } else if (err.message?.includes('auth/invalid-email')) {
        setError('Please enter a valid email address.');
      } else if (err.message?.includes('auth/weak-password')) {
        setError('Password is too weak. Use at least 6 characters.');
      } else {
        setError(err.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="sunny-sign-in-loading flex items-center justify-center py-20">
        <div className="text-gray-600 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="sunny-ui sunny-sign-in" data-mode={mode} data-login-as={loginAs}>
      <aside className="sunny-sign-in-welcome">
        <Sparkle className="sunny-sign-in-sparkle sunny-twinkle" />
        <div className="sunny-sign-in-greeting">
          <Owl pose="wave" height={160} className="sunny-sign-in-owl" />
          <div>
            <h2>Who is learning today?</h2>
            <SpeechBubble>Enter your details, then your secret PIN!</SpeechBubble>
          </div>
        </div>
        <ul className="sunny-sign-in-guide" aria-hidden="true">
          <li><span>Aa</span>Your name</li>
          <li><span>7–11</span>Your age</li>
          <li><span>#</span>Parent code</li>
          <li><span>••••</span>Your PIN</li>
        </ul>
      </aside>
      <div className="sunny-sign-in-panel">
        <div className="sunny-sign-in-title text-center mb-6 sm:mb-8">
          <div className="sunny-sign-in-emblem w-20 h-20 sm:w-24 sm:h-24 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl sm:text-4xl">
            {mode === 'forgot' ? '🔑' : mode === 'verify' ? '📧' : '🤖'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            {mode === 'forgot' ? 'Reset Password' : mode === 'verify' ? (verificationEmailSent ? 'Check Your Inbox' : 'Account Created') : mode === 'login' ? 'Welcome Back!' : 'Join DemiWura!'}
          </h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            {mode === 'forgot' ? "We'll send you a reset link" : mode === 'verify' ? 'One last step before you start learning' : 'Your AI-powered learning buddy'}
          </p>
          {mode === 'register' && (
            <p className="mt-2 text-xs font-semibold text-purple-700">
              Takes under 1 minute. Choose your role so we can show the right dashboard.
            </p>
          )}
        </div>

        {/* Mode Toggle - hide in forgot and verify mode */}
        {mode !== 'forgot' && mode !== 'verify' && (
        <div className="sunny-auth-tabs flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); setSuccessMessage(null); }}
            data-active={mode === 'login'}
            aria-pressed={mode === 'login'}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              mode === 'login' 
                ? 'bg-white shadow text-blue-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setLoginAs('parent'); setError(null); setSuccessMessage(null); }}
            data-active={mode === 'register'}
            aria-pressed={mode === 'register'}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              mode === 'register' 
                ? 'bg-white shadow text-purple-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Create Account
          </button>
        </div>
        )}

        {error && (
          <div className="sunny-auth-error mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm font-medium text-center">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="sunny-auth-success mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm font-medium text-center">
            {successMessage}
          </div>
        )}

        {/* Forgot Password Form */}
        {mode === 'forgot' ? (
          <form onSubmit={handleForgotPassword} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="email@example.com"
                required
                autoComplete="email"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); setSuccessMessage(null); }}
              className="w-full py-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
            >
              ← Back to Sign In
            </button>
          </form>
        ) : mode === 'verify' ? (
          <div className="space-y-4 text-center">
            {verificationEmailSent ? (
              <>
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-green-800 text-sm font-medium">Verification email sent to:</p>
                  <p className="text-green-900 font-bold break-all mt-1">{pendingVerificationEmail}</p>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Open the link in the email to activate your account, then sign in here.
                  <br />
                  <span className="text-amber-700 font-medium">Can't find it? Check your spam / junk folder.</span>
                </p>
              </>
            ) : (
              <p role="alert" className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-sm leading-relaxed">
                Your account is ready, but we could not send the verification email to{' '}
                <strong className="break-all">{pendingVerificationEmail}</strong>. Sign in, then choose “Resend Email” at the top of the page.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setEmail(pendingVerificationEmail);
                setError(null);
                setSuccessMessage(null);
              }}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all"
            >
              {verificationEmailSent ? "I've Verified — Sign In 🎉" : 'Sign In'}
            </button>
          </div>
        ) : mode === 'login' ? (
          <>
            {/* Login Type Toggle */}
            <div className="sunny-login-type flex mb-4 bg-gray-100 rounded-lg p-1">
              <button
                type="button"
                onClick={() => { setLoginAs('parent'); setError(null); setSuccessMessage(null); setTurnstileToken(''); }}
                data-active={loginAs === 'parent'}
                aria-pressed={loginAs === 'parent'}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                  loginAs === 'parent'
                    ? 'bg-white shadow text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Parent / Teacher
              </button>
              <button
                type="button"
                onClick={() => { setLoginAs('child'); setError(null); setSuccessMessage(null); setTurnstileToken(''); }}
                data-active={loginAs === 'child'}
                aria-pressed={loginAs === 'child'}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                  loginAs === 'child'
                    ? 'bg-white shadow text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Child
              </button>
            </div>

            {loginAs === 'child' ? (
              <form onSubmit={handleChildStart} className="space-y-4 sm:space-y-5">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  Ask your parent to create your profile first, then enter the same name, age, parent code and PIN.
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">How old are you?</label>
                  <div className="sunny-age-options grid grid-cols-5 gap-2">
                    {[7, 8, 9, 10, 11].map((ageOption) => (
                      <button
                        key={ageOption}
                        type="button"
                        onClick={() => setAge(ageOption)}
                        data-active={age === ageOption}
                        aria-pressed={age === ageOption}
                        className={`p-3 rounded-lg border-2 transition-all text-center font-bold ${
                          age === ageOption
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-blue-200 text-gray-700'
                        }`}
                      >
                        {ageOption}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Parent code</label>
                  <input
                    type="text"
                    value={parentCode}
                    onChange={(e) => setParentCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    placeholder="e.g., ABC123"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-center text-lg font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="4 to 6 digits"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-center text-lg font-bold"
                    required
                    autoComplete="off"
                  />
                  <p className="sunny-pin-help text-xs text-gray-500 mt-1">
                    Use the private PIN your parent created for your profile.
                  </p>
                </div>

                {turnstileSiteKey ? (
                  <div className="flex justify-center">
                    <TurnstileWidget
                      siteKey={turnstileSiteKey}
                      onToken={setTurnstileToken}
                      className="min-h-[65px]"
                    />
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Please wait...' : 'Start Learning 🚀'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="email@example.com"
                    required
                    autoComplete="email"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-16 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((shown) => !shown)}
                      className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-blue-700 hover:text-blue-900"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Please wait...' : 'Sign In 🚀'}
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(null); setSuccessMessage(null); }}
                  className="w-full py-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
                >
                  Forgot your password?
                </button>
              </form>
            )}
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="email@example.com"
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
              <p className="text-xs text-gray-500 mt-1">Use at least 6 characters. Avoid starting or ending with a space.</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">What's your name?</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
              <p className="font-semibold text-purple-900">👨‍👩‍👧 Parent account</p>
              <p className="mt-1 text-sm text-purple-800">Create your family account, then create each child's profile and private PIN in Parent Monitoring. Teacher and administrator access is issued securely by an existing administrator.</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Please wait...' : 'Create Account 🎉'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-gray-500 mt-4">
          {mode === 'forgot'
            ? "Remember your password? Choose 'Back to Sign In'"
            : mode === 'verify'
              ? "Already verified? Choose 'I've Verified — Sign In' above"
              : mode === 'login'
                ? "Don't have an account? Choose 'Create Account' above"
                : "Already have an account? Choose 'Sign In' above"
          }
        </p>
      </div>
    </div>
  );
};

export default LoginView;
