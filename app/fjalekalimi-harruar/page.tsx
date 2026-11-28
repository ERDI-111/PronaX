'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'success'>('request');

  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  const [cooldown, setCooldown] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(300);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step !== 'reset' || expirySeconds <= 0) return;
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

  useEffect(() => {
    if (step === 'reset') {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => {
        digitRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  const requestResetCode = async (isResend = false) => {
    if (loading) return;
    setLoading(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Dështoi dërgimi i kodit të rivendosjes. Provoni përsëri.');
        if (typeof data.waitSeconds === 'number') {
          setCooldown(data.waitSeconds);
        }
        setLoading(false);
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setExpirySeconds(300);
      setRemainingAttempts(5);
      if (isResend) {
        setDigits(['', '', '', '', '', '']);
        setInfoMessage('Kodi i ri u dërgua me sukses. Kontrolloni edhe Spam.');
      }
      setStep('reset');
    } catch {
      setErrorMessage('Ndodhi një gabim gjatë lidhjes me serverin. Provoni përsëri.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestResetCode(false);
  };

  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    setErrorMessage('');

    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, 6);
      const nextDigits = [...digits];
      const startIdx = slice.length === 6 ? 0 : index;
      for (let i = 0; i < slice.length && startIdx + i < 6; i++) {
        nextDigits[startIdx + i] = slice[i];
      }
      setDigits(nextDigits);
      digitRefs.current[Math.min(startIdx + slice.length, 5)]?.focus();
      return;
    }

    const char = cleaned.slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = char;
    setDigits(nextDigits);

    if (char && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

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
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const nextDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      nextDigits[i] = pasted[i];
    }
    setDigits(nextDigits);
    setErrorMessage('');
    digitRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const code = digits.join('');
    if (code.length !== 6) {
      setErrorMessage('Ju lutem plotësoni të 6 shifrat e kodit.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('Fjalëkalimi i ri duhet të ketë të paktën 8 karaktere.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Fjalëkalimet nuk përputhen.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Dështoi rivendosja e fjalëkalimit.');
        if (typeof data.remainingAttempts === 'number') {
          setRemainingAttempts(data.remainingAttempts);
        }
        setLoading(false);
        return;
      }

      setStep('success');
    } catch {
      setErrorMessage('Ndodhi një gabim gjatë lidhjes. Provoni përsëri.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
            {step === 'success' ? (
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  Fjalëkalimi u ndryshua!
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  Fjalëkalimi për <strong className="text-slate-800 dark:text-slate-200">{email}</strong> u rivendos me sukses. Tani mund të kyçeni me fjalëkalimin tuaj të ri.
                </p>
                <Link
                  href="/kycu"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl text-xs transition-all"
                >
                  <span>Kyçu tani</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : step === 'reset' ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Vendos Fjalëkalimin e Ri</h1>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Nëse adresa ekziston, kodi 6-shifror u dërgua në:
                  </p>
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 font-mono">
                    {email}
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p>{errorMessage}</p>
                      {remainingAttempts !== null && remainingAttempts > 0 && remainingAttempts < 5 && (
                        <p className="text-[11px] mt-1 font-semibold">
                          Keni edhe {remainingAttempts} {remainingAttempts === 1 ? 'tentativë' : 'tentativa'}.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {infoMessage && (
                  <div
                    role="status"
                    className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span>{infoMessage}</span>
                  </div>
                )}

                <form onSubmit={handleResetSubmit} className="space-y-4 text-xs">
                  <div role="group" aria-labelledby="reset-otp-label">
                    <span
                      id="reset-otp-label"
                      className="block text-center font-semibold text-slate-700 dark:text-slate-300 mb-2.5"
                    >
                      Shëno kodin 6-shifror nga email-i
                    </span>
                    <div className="flex justify-between gap-1.5 sm:gap-2.5" onPaste={handlePaste}>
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
                          className="flex-1 min-w-0 max-w-12 h-12 text-center text-xl font-black font-mono bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-600 transition-all dark:text-white"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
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
                          onClick={() => requestResetCode(true)}
                          disabled={loading}
                          className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Ridërgo kodin</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="new-password" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Fjalëkalimi i ri (min. 8 karaktere)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                      <input
                        id="new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white dark:focus:bg-slate-600 transition-colors dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Fshih fjalëkalimin' : 'Shfaq fjalëkalimin'}
                        aria-pressed={showPassword}
                        className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm-new-password" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Konfirmo fjalëkalimin e ri
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                      <input
                        id="confirm-new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white dark:focus:bg-slate-600 transition-colors dark:text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || digits.some((d) => !d) || expirySeconds <= 0}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>{loading ? 'Duke ruajtur...' : 'Ndrysho Fjalëkalimin'}</span>
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('request');
                      setDigits(['', '', '', '', '', '']);
                      setErrorMessage('');
                      setInfoMessage('');
                    }}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Ndrysho adresën email</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-center mb-7">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Keni harruar fjalëkalimin?</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Shkruani adresën tuaj email dhe do t&apos;ju dërgojmë një kod 6-shifror për ta rivendosur fjalëkalimin.
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleRequestSubmit} className="space-y-4 text-xs">
                  <div>
                    <label htmlFor="forgot-email" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Adresa Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="adresa@shembull.com"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white dark:focus:bg-slate-600 transition-colors dark:text-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span>{loading ? 'Duke dërguar kodin...' : 'Dërgo Kodin e Rivendosjes'}</span>
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>

                <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-700 text-center">
                  <Link
                    href="/kycu"
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center justify-center gap-1.5 font-medium"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kthehu te faqja e kyçjes</span>
                  </Link>
                </div>
              </>
            )}
          </div>
          <div className="mt-5 text-center flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Kodi 6-shifror skadon pas 5 minutash dhe përdoret vetëm një herë</span>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
