'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator, PlusCircle, TrendingUp } from 'lucide-react';
import type { MunicipalityMarketStat } from '@/lib/market/stats';
import { useLanguage } from '@/lib/i18n/LanguageProvider';

interface MarketEstimatorProps {
  municipalities: MunicipalityMarketStat[];
}

export default function MarketEstimator({ municipalities }: MarketEstimatorProps) {
  const { t } = useLanguage();
  const sortedByName = useMemo(
    () => [...municipalities].sort((a, b) => a.municipalityName.localeCompare(b.municipalityName)),
    [municipalities]
  );

  const [selectedMuniId, setSelectedMuniId] = useState<string>('prishtine');
  const [listingType, setListingType] = useState<'shitje' | 'qira'>('shitje');
  const [areaM2, setAreaM2] = useState<string>('85');

  const selected = useMemo(
    () => sortedByName.find((m) => m.municipalityId === selectedMuniId) || sortedByName[0],
    [sortedByName, selectedMuniId]
  );

  const areaNum = Math.max(0, Number(areaM2) || 0);

  const estimate = useMemo(() => {
    if (!selected || areaNum <= 0) return null;

    if (listingType === 'shitje') {
      const rate = selected.avgSalePricePerM2 ?? selected.referenceSalePricePerM2 ?? 750;
      const isLive = selected.avgSalePricePerM2 !== null;
      const mid = Math.round(rate * areaNum);
      return {
        rate,
        isLive,
        low: Math.round(mid * 0.88),
        mid,
        high: Math.round(mid * 1.12),
        unit: '€',
        rateLabel: `${rate.toLocaleString('sq-AL')} €/m²`,
      };
    } else {
      const ratePerM2 =
        selected.avgRentPricePerM2 ??
        (selected.referenceRentMonthly ? Number((selected.referenceRentMonthly / 70).toFixed(2)) : 3.2);
      const isLive = selected.avgRentPricePerM2 !== null;
      const mid = Math.round(ratePerM2 * areaNum);
      return {
        rate: ratePerM2,
        isLive,
        low: Math.round(mid * 0.85),
        mid,
        high: Math.round(mid * 1.15),
        unit: '€/muaj',
        rateLabel: `${ratePerM2} €/m²/muaj`,
      };
    }
  }, [selected, areaNum, listingType]);

  return (
    <section className="bg-gradient-to-br from-[#0B192C] to-[#142C4C] text-white rounded-3xl p-6 sm:p-8 shadow-lg mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
            <Calculator className="w-3.5 h-3.5" />
            <span>{t('est.badge')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            {t('est.title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {t('est.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto lg:min-w-[480px]">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">{t('filter.municipality')}</label>
            <select
              value={selectedMuniId}
              onChange={(e) => setSelectedMuniId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {sortedByName.map((m) => (
                <option key={m.municipalityId} value={m.municipalityId} className="text-slate-900">
                  {m.municipalityName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">{t('hero.typeLabel')}</label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value === 'qira' ? 'qira' : 'shitje')}
              className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="shitje" className="text-slate-900">{t('filter.sale')}</option>
              <option value="qira" className="text-slate-900">{t('filter.rent')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">{t('est.areaLabel')}</label>
            <input
              type="number"
              min={1}
              max={100000}
              value={areaM2}
              onChange={(e) => setAreaM2(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>
      </div>

      {estimate && selected && (
        <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>
                {t('est.estimateFor')} <strong>{areaNum} m²</strong> {t('est.in')} <strong>{selected.municipalityName}</strong> (
                {estimate.rateLabel})
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-emerald-300">
                {estimate.isLive ? t('est.liveBadge') : t('est.refBadge')}
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">
              {estimate.low.toLocaleString('sq-AL')} – {estimate.high.toLocaleString('sq-AL')} {estimate.unit}
            </div>
          </div>

          <Link
            href="/publiko"
            prefetch={false}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B192C] text-xs font-black transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('est.cta')}</span>
          </Link>
        </div>
      )}
    </section>
  );
}
