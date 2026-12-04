'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Bell, BellOff, ExternalLink, Loader2, Search, Trash2 } from 'lucide-react';
import type { SavedSearchFilters, SavedSearchRecord } from '@/lib/saved-searches/types';

function buildSearchUrl(filters: SavedSearchFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.tipi) params.set('tipi', filters.tipi);
  if (filters.kategoria) params.set('kategoria', filters.kategoria);
  if (filters.komuna) params.set('komuna', filters.komuna);
  if (filters.cmimi_min !== undefined) params.set('cmimi_min', String(filters.cmimi_min));
  if (filters.cmimi_max !== undefined) params.set('cmimi_max', String(filters.cmimi_max));
  const qs = params.toString();
  return qs ? `/prona?${qs}` : '/prona';
}

function getFilterBadges(filters: SavedSearchFilters): string[] {
  const badges: string[] = [];
  if (filters.tipi === 'shitje') badges.push('Në Shitje');
  if (filters.tipi === 'qira') badges.push('Me Qira');
  if (filters.komuna) badges.push(filters.komuna);
  if (filters.kategoria) badges.push(filters.kategoria);
  if (filters.cmimi_min !== undefined) badges.push(`Min ${filters.cmimi_min.toLocaleString('sq-AL')} €`);
  if (filters.cmimi_max !== undefined) badges.push(`Max ${filters.cmimi_max.toLocaleString('sq-AL')} €`);
  if (filters.q) badges.push(`"${filters.q}"`);
  return badges;
}

export default function SavedSearchesPage() {
  const [items, setItems] = useState<SavedSearchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/saved-searches')
      .then(async (res) => {
        if (res.status === 401) {
          setRequiresAuth(true);
          return null;
        }
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data?.savedSearches && Array.isArray(data.savedSearches)) {
          setItems(data.savedSearches);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleEmailAlert = async (item: SavedSearchRecord) => {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/saved-searches/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notify_email: !item.notify_email }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((row) => (row.id === item.id ? data.savedSearch || { ...row, notify_email: !row.notify_email } : row))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/saved-searches/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems((prev) => prev.filter((row) => row.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
              <span>Paneli i Përdoruesit</span>
              <span>/</span>
              <span>Kërkimet e Ruajtura</span>
            </div>
            <h1 className="text-3xl font-black text-[#0B192C] tracking-tight">
              Kërkimet &amp; Njoftimet ({items.length})
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Merrni njoftim me email sapo të publikohet një pronë që përputhet me filtrat tuaj.
            </p>
          </div>

          <Link
            href="/prona"
            className="px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold transition-colors self-start sm:self-auto inline-flex items-center gap-2"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Krijo Kërkim të Ri</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm">
            <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Duke ngarkuar kërkimet e ruajtura...</p>
          </div>
        ) : requiresAuth ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
            <Bell className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">Kyçuni për të menaxhuar kërkimet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Hyni në llogarinë tuaj PronaX për të parë, aktivizuar ose fshirë njoftimet për kërkimet e ruajtura.
            </p>
            <Link
              href="/kycu?redirect=/dashboard/kerkimet"
              className="inline-flex px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              Kyçu në Llogari
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-3">
            <Bell className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">Nuk keni asnjë kërkim të ruajtur</h3>
            <p className="text-xs text-slate-500">
              Shkoni te faqja e pronave, vendosni filtrat dhe klikoni &ldquo;Ruaj Kërkimin&rdquo;.
            </p>
            <div className="pt-2">
              <Link
                href="/prona"
                className="inline-flex px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                Eksploro Pronat
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const badges = getFilterBadges(item.filters);
              const isBusy = busyId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B192C]">{item.name}</h3>
                      {item.match_count > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                          {item.match_count} njoftime të dërguara
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {badges.map((badge) => (
                        <span
                          key={badge}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-400">
                      Ruajtur më {new Date(item.created_at).toLocaleDateString('sq-AL')} • Email: {item.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => toggleEmailAlert(item)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                        item.notify_email
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {item.notify_email ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                      <span>{item.notify_email ? 'Email Aktiv' : 'Email i Ndalur'}</span>
                    </button>

                    <Link
                      href={buildSearchUrl(item.filters)}
                      className="px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Hap</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
                      title="Fshi kërkimin"
                      aria-label="Fshi kërkimin"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
