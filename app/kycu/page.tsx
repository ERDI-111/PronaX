'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getGoogleAuthErrorMessage } from '@/lib/auth/google-errors';
import {
  Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff,
  AlertCircle, KeyRound, CheckCircle2, RefreshCw, ArrowLeft, Clock
} from 'lucide-react';

function sanitizeRedirectTo(raw: string | null): string {
  if (!raw) return '/dashboard/pronat';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/dashboard/pronat';
  }
  return trimmed;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = sanitizeRedirectTo(searchParams.get('redirectTo'));

  // Step state: 'credentials' | 'verification'
  const [step, setStep] = useState<'credentials' | 'verification'>('credentials');

  // Form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 6-digit code inputs
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);
  const verifyingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // States & feedback
  const [loading, setLoading] = useState(false);
  // A failed Google sign-in comes back here as ?error=<code>
  const [errorMessage, setErrorMessage] = useState(
    () => getGoogleAuthErrorMessage(searchParams.get('error')) || ''
  );
  const [suggestGoogle, setSuggestGoogle] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  // Timers
  const [cooldown, setCooldown] = useState(0); // Cooldown for resend (60s)
  const [expirySeconds, setExpirySeconds] = useState(300); // 5 minutes expiration

  // Cleanup pending timeouts on unmount
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Expiry countdown effect
  useEffect(() => {
    if (step !== 'verification' || expirySeconds <= 0) return;
    const timer = setInterval(() => {
      setExpirySeconds((prev) => {
        if (prev <= 1) {
          setErrorMessage('Kodi ka skaduar. Ju lutem kërkoni një kod të ri.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [step, expirySeconds]);

  // Focus first digit box when switching to verification step
  useEffect(() => {
    if (step === 'verification') {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => {
        digitRefs.current[0]?.focus();
      }, 100);
      return () => {
        if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      };
    }
  }, [step]);

  // Handle credentials submit (Step 1 -> Step 2)
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErrorMessage('');
    setSuggestGoogle(false);
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, checkCredentials: true }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Dështoi dërgimi i kodit. Ju lutem provoni përsëri.');
        setSuggestGoogle(data.errorCode === 'email_sandbox_mode' || data.errorCode === 'delivery_failed');
        setLoading(false);
        return;
      }

      if (data.isSimulated) {
        setErrorMessage(
          'Shërbimi i email-it nuk është konfiguruar ende në server. Ju lutem kyçuni me butonin "Vazhdo me Google" më lart.'
        );
        setSuggestGoogle(true);
        setLoading(false);
        return;
      }

      // Success -> move to Step 2
      setStep('verification');
      setCooldown(data.cooldownSeconds || 60);
      setExpirySeconds(300); // 5 minutes
      setRemainingAttempts(5);
    } catch {
      setErrorMessage('Ndodhi një gabim gjatë lidhjes. Ju lutem provoni përsëri.');
    } finally {
      setLoading(false);
    }
  };

  // Handle digit input change, SMS autofill multi-char, & auto-advance
  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    setErrorMessage('');

    // Handle multi-digit input (e.g., OS SMS/email autofill or mobile paste into a field)
    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, 6);
      const newDigits = [...digits];
      const startIdx = slice.length === 6 ? 0 : index;
      for (let i = 0; i < slice.length && startIdx + i < 6; i++) {
        newDigits[startIdx + i] = slice[i];
      }
      setDigits(newDigits);
      const nextFocus = Math.min(startIdx + slice.length, 5);
      digitRefs.current[nextFocus]?.focus();
      if (newDigits.every((d) => d !== '')) {
        handleVerifyCode(newDigits.join(''));
      }
      return;
    }

    const char = cleaned.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    if (char && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }

    // Auto-verify if all 6 digits entered
    if (char && newDigits.every((d) => d !== '')) {
      handleVerifyCode(newDigits.join(''));
    }
  };

  // Handle keyboard navigation in OTP inputs
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      e.preventDefault();
      digitRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      digitRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      digitRefs.current[index + 1]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      digitRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      digitRefs.current[5]?.focus();
    }
  };

  // Handle pasting full 6 digits
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      newDigits[i] = pasted[i];
    }
    setDigits(newDigits);
    setErrorMessage('');

    const focusIdx = Math.min(pasted.length, 5);
    digitRefs.current[focusIdx]?.focus();

    if (pasted.length === 6) {
      handleVerifyCode(pasted);
    }
  };

  // Handle verify submission (Step 2) with double-submit guard
  const handleVerifyCode = async (codeToVerify?: string) => {
    if (verifyingRef.current || loading) return;
    const code = codeToVerify || digits.join('');
    if (code.length !== 6) {
      setErrorMessage('Ju lutem plotësoni të 6 shifrat e kodit.');
      return;
    }

    verifyingRef.current = true;
    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Kodi është i pasaktë.');
        if (typeof data.remainingAttempts === 'number') {
          setRemainingAttempts(data.remainingAttempts);
        }
        setLoading(false);
        verifyingRef.current = false;
        return;
      }

      setSuccessMessage('Kodi u verifikua me sukses! Po kyçeni...');
      try {
        const payload = data.user || {
          email: email.toLowerCase().trim(),
          fullName: email.split('@')[0],
          role: 'user',
        };
        localStorage.setItem('pronax_user', JSON.stringify(payload));
        window.dispatchEvent(new Event('pronax_auth_change'));

        // Admin auto-redirect based on authoritative role from server response
        const targetUrl =
          payload.role === 'admin' &&
          redirectTo === '/dashboard/pronat'
            ? '/admin/dashboard'
            : redirectTo;

        if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = setTimeout(() => {
          router.push(targetUrl);
          router.refresh();
        }, 700);
      } catch {
        if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = setTimeout(() => {
          router.push(redirectTo);
          router.refresh();
        }, 700);
      }
    } catch {
      setErrorMessage('Ndodhi një gabim gjatë verifikimit. Provoni përsëri.');
      setLoading(false);
      verifyingRef.current = false;
    }
  };

  // Handle Resend code
  const handleResend = async () => {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, checkCredentials: false }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Dështoi ridërgimi i kodit.');
        setLoading(false);
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setExpirySeconds(300);
      setDigits(['', '', '', '', '', '']);
      setRemainingAttempts(5);
      setSuccessMessage('Kodi i ri u dërgua me sukses.');
      if (data.isSimulated) {
        setErrorMessage('Shërbimi i email-it nuk është konfiguruar në server. Ju lutem kontaktoni administratorin.');
      }
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => digitRefs.current[0]?.focus(), 100);
    } catch {
      setErrorMessage('Ndodhi një gabim gjatë ridërgimit.');
    } finally {
      setLoading(false);
    }
  };

  // Format mm:ss
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-8 shadow-sm">
        {/* ================= STEP 1: CREDENTIALS ================= */}
        {step === 'credentials' ? (
          <>
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Kyçu në PronaX</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mirë se vini përsëri! Kyçje e sigurt me verifikim me dy hapa (2FA).
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p>{errorMessage}</p>
                  {suggestGoogle && (
                    <a
                      href={`/api/auth/google?redirectTo=${encodeURIComponent(redirectTo)}`}
                      className="inline-flex items-center gap-1 font-bold underline text-emerald-700 dark:text-emerald-400"
                    >
                      <span>Vazhdo me Google tani</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            )}
          

            {/* Google Sign-in Option */}
            <div className="mb-6">
              {/* Plain <a>: this must be a full page navigation and must never be prefetched */}
              <a
                href={`/api/auth/google?redirectTo=${encodeURIComponent(redirectTo)}`}
                className="w-full py-3 px-4 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600/80 text-slate-800 dark:text-white font-bold rounded-2xl shadow-xs transition-all text-xs flex items-center justify-center gap-3 group hover:border-slate-400"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Vazhdo me Google</span>
              </a>

              <div className="relative my-5 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                </div>
                <span className="relative bg-white dark:bg-slate-800 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  ose me email & fjalëkalim
                </span>
              </div>
            </div>

            <form onSubmit={handleCredentialsSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="login-email" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Adresa Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="shembull@pronax.online"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-600 transition-colors dark:text-white dark:placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="font-semibold text-slate-700 dark:text-slate-300">Fjalëkalimi</label>
                  <Link
                    href="/fjalekalimi-harruar"
                    className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-medium"
                  >
                    Keni harruar fjalëkalimin?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-600 transition-colors dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Fshih fjalëkalimin' : 'Shfaq fjalëkalimin'}
                    aria-pressed={showPassword}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#0B192C] hover:bg-[#162436] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{loading ? 'Duke dërguar kodin...' : 'Vazhdo me Verifikim'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 text-center text-xs text-slate-600 dark:text-slate-400">
              <span>Nuk keni ende llogari? </span>
              <Link href="/regjistrohu" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                Regjistrohuni falas
              </Link>
            </div>
          </>
        ) : (
          /* ================= STEP 2: 6-DIGIT CODE VERIFICATION ================= */
          <div>
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">Verifikimi me Kod</h1>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Kemi dërguar një kod 6-shifror në adresën:
              </p>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 font-mono">
                {email}
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p>{errorMessage}</p>
                  {remainingAttempts !== null && remainingAttempts > 0 && (
                    <p className="text-[11px] mt-1 font-semibold">
                      Keni edhe {remainingAttempts} {remainingAttempts === 1 ? 'tentativë' : 'tentativa'} para bllokimit.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* 6-Digit Inputs */}
            <div className="my-6" role="group" aria-labelledby="otp-group-label">
              <span id="otp-group-label" className="block text-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Shëno kodin 6-shifror
              </span>
              <div className="flex justify-between gap-1.5 sm:gap-3" onPaste={handlePaste}>
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      digitRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    aria-label={`Shifra ${idx + 1} nga 6`}
                    maxLength={idx === 0 ? 6 : 1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="flex-1 min-w-0 max-w-12 h-12 sm:h-14 text-center text-xl sm:text-2xl font-black font-mono bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-600 transition-all dark:text-white"
                  />
                ))}
              </div>
            </div>

            {/* Timers info */}
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-5 px-1">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  Skadon pas: <strong className="text-slate-700 dark:text-slate-200">{formatTimer(expirySeconds)}</strong>
                </span>
              </div>
              <div>
                {cooldown > 0 ? (
                  <span>
                    Ridërgimi pas: <strong>{cooldown}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={loading}
                    className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Ridërgo kodin</span>
                  </button>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={() => handleVerifyCode()}
              disabled={loading || digits.some((d) => !d) || expirySeconds <= 0}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Duke verifikuar...' : 'Konfirmo & Kyçu'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            {/* Change Email back button */}
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setDigits(['', '', '', '', '', '']);
                  setErrorMessage('');
                }}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ndrysho adresën email</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 text-center flex items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Verifikim me dy hapa (2FA) me skadim 5-minutësh</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
