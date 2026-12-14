'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCircle2, Mail, X, Loader2 } from 'lucide-react';
import type { SavedSearchFilters } from '@/lib/saved-searches/types';

interface SaveSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: SavedSearchFilters;
}

export default function SaveSearchModal({ isOpen, onClose, filters }: SaveSearchModalProps) {
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [searchName, setSearchName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSuccessMsg(null);

    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const email = data?.user?.email || data?.email || null;
        if (typeof email === 'string' && email.includes('@')) {
          setAuthEmail(email);
        } else {
          setAuthEmail(null);
        }
      })
      .catch(() => setAuthEmail(null));
  }, [isOpen]);

  if (!isOpen) return null;

  const filterBadges: string[] = [];
  if (filters.tipi === 'shitje') filterBadges.push('Në Shitje');
  if (filters.tipi === 'qira') filterBadges.push('Me Qira');
  if (filters.komuna) filterBadges.push(`Komuna: ${filters.komuna}`);
  if (filters.kategoria) filterBadges.push(`Kategoria: ${filters.kategoria}`);
  if (filters.cmimi_min) filterBadges.push(`Min: ${filters.cmimi_min.toLocaleString('sq-AL')} €`);
  if (filters.cmimi_max) filterBadges.push(`Max: ${filters.cmimi_max.toLocaleString('sq-AL')} €`);
  if (filters.q) filterBadges.push(`"${filters.q}"`);

  const hasFilters = filterBadges.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!hasFilters) {
      setError('Zgjidhni të paktën një filtër (komunën, llojin, çmimin ose fjalën kyçe) para se ta ruani kërkimin.');
      return;
    }

    const emailToSend = authEmail || emailInput.trim();
    if (!emailToSend) {
      setError('Ju lutem vendosni adresën tuaj të email-it për të marrë njoftimet.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/saved-searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: searchName.trim() || undefined,
          email: emailToSend,
          filters,
          notify_email: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Nuk u arrit të ruhet kërkimi. Provoni sërish.');
        return;
      }
      setSuccessMsg(
        data?.message ||
          'Kërkimi u ruajt! Do të merrni njoftim sa herë publikohet një pronë e re që përputhet.'
      );
      setSearchName('');
    } catch {
      setError('Gabim në rrjet. Ju lutem provoni sërish.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Mbyll"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#0B192C]">Ruaj Kërkimin & Merr Njoftime</h3>
            <p className="text-xs text-slate-500">
              Njoftohuni me email sa herë publikohet një pronë e re me këto kritere.
            </p>
          </div>
        </div>

        {/* Active filter badges */}
        <div className="bg-slate-50 rounded-2xl p-3 mb-4 border border-slate-100">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Kriteret aktive
          </div>
          {hasFilters ? (
            <div className="flex flex-wrap gap-1.5">
              {filterBadges.map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  {badge}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-amber-600 font-medium">
              Nuk keni zgjedhur asnjë filtër ende. Zgjidhni komunën, llojin ose çmimin.
            </p>
          )}
        </div>

        {successMsg ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{successMsg}</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              {authEmail && (
                <Link
                  href="/dashboard/kerkimet"
                  prefetch={false}
                  className="px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold transition-colors"
                >
                  Menaxho Kërkimet e Mia
                </Link>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Mbyll
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Emri i kërkimit (opsional)
              </label>
              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                maxLength={100}
                placeholder="p.sh. Banesë në Prishtinë deri 120,000 €"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            {authEmail ? (
              <div className="flex items-center gap-2 text-xs text-slate-600 bg-emerald-50/60 border border-emerald-100 rounded-xl px-3.5 py-2.5">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Njoftimet do të dërgohen në: <strong className="text-slate-900">{authEmail}</strong>
                </span>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email-i juaj për njoftime *
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="emri@shembull.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Anulo
              </button>
              <button
                type="submit"
                disabled={submitting || !hasFilters}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-colors flex items-center gap-2"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Ruaj Kërkimin</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
