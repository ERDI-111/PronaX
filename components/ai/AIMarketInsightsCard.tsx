'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Building2, Info } from 'lucide-react';
import { getMunicipality } from '@/lib/locations/kosovo-data';

interface AIMarketInsightsCardProps {
  municipality: string;
  propertyType?: string;
  listingType?: 'shitje' | 'qira';
  propertyPrice?: number;
  areaM2?: number;
}

interface RealMarketStats {
  totalActiveInMunicipality: number;
  avgPricePerM2: number | null;
  avgPriceEur: number | null;
  minPriceEur: number | null;
  maxPriceEur: number | null;
  sampleCount: number;
}

export function AIMarketInsightsCard({
  municipality,
  listingType = 'shitje',
  propertyPrice,
  areaM2,
}: AIMarketInsightsCardProps) {
  const [stats, setStats] = useState<RealMarketStats | null>(null);
  const [loaded, setLoaded] = useState(false);

  const muniMeta = getMunicipality(municipality);
  const cityLabel = muniMeta?.name || municipality;

  useEffect(() => {
    let active = true;

    async function loadRealMarketStats() {
      try {
        const params = new URLSearchParams({
          komuna: cityLabel,
          tipi: listingType,
          per_page: '48',
        });
        const res = await fetch(`/api/properties/search?${params.toString()}`);
        const data = await res.json();
        const items: any[] = Array.isArray(data?.properties) ? data.properties : [];

        const validPrices = items
          .map((p) => Number(p.price))
          .filter((n) => Number.isFinite(n) && n > 0);

        const validM2Rates = items
          .filter((p) => Number(p.price) > 0 && Number(p.area_m2) > 0)
          .map((p) => Number(p.price) / Number(p.area_m2));

        const avgPriceEur =
          validPrices.length >= 2
            ? Math.round(validPrices.reduce((a, b) => a + b, 0) / validPrices.length)
            : null;

        const avgPricePerM2 =
          validM2Rates.length >= 2
            ? Math.round(validM2Rates.reduce((a, b) => a + b, 0) / validM2Rates.length)
            : null;

        if (active) {
          setStats({
            totalActiveInMunicipality: typeof data?.total === 'number' ? data.total : items.length,
            avgPricePerM2,
            avgPriceEur,
            minPriceEur: validPrices.length > 0 ? Math.min(...validPrices) : null,
            maxPriceEur: validPrices.length > 0 ? Math.max(...validPrices) : null,
            sampleCount: validM2Rates.length,
          });
          setLoaded(true);
        }
      } catch {
        if (active) {
          setLoaded(true);
        }
      }
    }

    if (municipality) {
      loadRealMarketStats();
    }

    return () => {
      active = false;
    };
  }, [municipality, cityLabel, listingType]);

  const currentM2Price =
    propertyPrice && areaM2 && areaM2 > 0 ? Math.round(propertyPrice / areaM2) : null;

  // Avoid rendering empty card if there are neither area price nor any stats loaded
  if (!loaded || (!currentM2Price && !stats?.avgPricePerM2 && !stats?.totalActiveInMunicipality)) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              Të Dhënat e Çmimit në {cityLabel}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Përllogaritur nga shpalljet aktive në platformë
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {currentM2Price && (
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60">
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 block mb-0.5">
              Çmimi i kësaj Prone
            </span>
            <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-300">
              {currentM2Price.toLocaleString('sq-AL')} €
              <span className="text-xs font-normal text-emerald-600/80">/m²</span>
            </span>
          </div>
        )}

        {stats?.avgPricePerM2 && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/60">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-0.5">
              Mesatarja në {cityLabel}
            </span>
            <span className="text-base font-extrabold text-slate-900 dark:text-white">
              {stats.avgPricePerM2.toLocaleString('sq-AL')} €
              <span className="text-xs font-normal text-slate-400">/m²</span>
            </span>
          </div>
        )}

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/60">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-0.5">
            Shpallje Aktive ({listingType === 'shitje' ? 'Shitje' : 'Qira'})
          </span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>{stats?.totalActiveInMunicipality ?? 1}</span>
          </span>
        </div>
      </div>

      {stats?.avgPricePerM2 && stats?.minPriceEur && stats?.maxPriceEur ? (
        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/80 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-700 flex items-start gap-2">
          <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <p>
            Bazuar në {stats.sampleCount} shpallje aktive për {listingType === 'shitje' ? 'shitje' : 'qira'} në{' '}
            {cityLabel}, çmimet aktuale në platformë lëvizin nga{' '}
            <strong>{stats.minPriceEur.toLocaleString('sq-AL')} €</strong> deri në{' '}
            <strong>{stats.maxPriceEur.toLocaleString('sq-AL')} €</strong>.
          </p>
        </div>
      ) : (
        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/80 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-700 flex items-start gap-2">
          <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <p>
            Aktualisht kjo është ndër shpalljet e para aktive për {listingType === 'shitje' ? 'shitje' : 'qira'} në{' '}
            {cityLabel}. Çmimi për metër katror llogaritet automatikisht kur sipërfaqja është e specifikuar.
          </p>
        </div>
      )}
    </div>
  );
}
