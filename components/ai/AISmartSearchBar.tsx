'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { SearchFilters } from '@/lib/ai/types';

export function AISmartSearchBar() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    setIsSearching(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'smart_search',
          message: cleanQuery,
        }),
      });

      const data = await res.json();
      let filters: Partial<SearchFilters> = {};

      try {
        const jsonMatch = data.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          filters = JSON.parse(jsonMatch[0]);
        }
      } catch {
        // Fallback
      }

      // Ndërto parametrat e URL-së për te /prona
      const params = new URLSearchParams();
      if (cleanQuery) params.set('q', cleanQuery);
      if (filters.municipality) params.set('komuna', filters.municipality);
      if (filters.propertyType) params.set('kategoria', filters.propertyType);
      if (filters.listingType) params.set('tipi', filters.listingType);
      if (filters.maxPrice) params.set('cmimiMax', filters.maxPrice.toString());
      if (filters.minPrice) params.set('cmimiMin', filters.minPrice.toString());

      router.push(`/prona?${params.toString()}`);
    } catch {
      // Në rast gabimi, kërko me tekst të thjeshtë
      router.push(`/prona?q=${encodeURIComponent(cleanQuery)}`);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSearch} className="relative flex items-center">
        <div className="absolute left-4 flex items-center text-slate-400 pointer-events-none">
          <Search className="w-4 h-4" />
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Kërkoni p.sh.: Banesë në Prishtinë nën 80,000 € ose Shtëpi me qira..."
          disabled={isSearching}
          className="w-full pl-11 pr-24 sm:pr-28 py-3.5 sm:py-4 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-800 shadow-lg focus:outline-none focus:border-emerald-500 transition-all placeholder:text-slate-400"
        />

        <div className="absolute right-2 flex items-center">
          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow active:scale-95"
          >
            {isSearching ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Kërko</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Shembuj të shpejtë kërkimi */}
      <div className="mt-2 flex items-center gap-1.5 overflow-x-auto text-[11px] text-slate-500 dark:text-slate-400 px-2 scrollbar-none">
        <span className="shrink-0 font-medium text-slate-400">Shembuj:</span>
        {[
          'Banesë në Pejë nën 80,000 €',
          'Shtëpi në Prishtinë me 3 dhoma',
          'Qira në Pejë nën 300 €',
          'Tokë në Prizren',
        ].map((example, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setQuery(example);
            }}
            className="shrink-0 hover:text-emerald-600 dark:hover:text-emerald-400 underline decoration-slate-300 dark:decoration-slate-700 hover:decoration-emerald-500 transition-colors"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
