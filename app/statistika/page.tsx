import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MarketEstimator from '@/components/market/MarketEstimator';
import { PaymentStore } from '@/lib/payments/store';
import { computeMarketStats } from '@/lib/market/stats';
import { BarChart3, Building2, MapPin, TrendingUp } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Statistikat e Tregut & Çmimet Mesatare për m² në Kosovë',
  description:
    'Shihni çmimin mesatar për m² në Prishtinë, Prizren, Pejë, Ferizaj dhe të gjitha komunat e Kosovës, plus vlerësuesin e shpejtë të pronës në PronaX.',
  alternates: { canonical: '/statistika' },
  openGraph: {
    title: 'Statistikat e Tregut të Pronave në Kosovë | PronaX',
    description:
      'Çmimet mesatare për m² në shitje dhe qira në Kosovë të llogaritura nga shpalljet aktive në PronaX.',
    url: '/statistika',
  },
};

async function MarketStatsContent() {
  await connection();
  const allProperties = await PaymentStore.getMarketStatsListings().catch(() => []);
  const stats = computeMarketStats(allProperties);

  return (
    <>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1">Shpallje Aktive</div>
          <div className="text-2xl font-black text-[#0B192C]">{stats.totalActiveListings}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {stats.totalSaleListings} në shitje • {stats.totalRentListings} me qira
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1">Mesatarja Kombëtare (Shitje)</div>
          <div className="text-2xl font-black text-emerald-600">
            {stats.nationalAvgSalePerM2 !== null
              ? `${stats.nationalAvgSalePerM2.toLocaleString('sq-AL')} €/m²`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Nga shpalljet aktive me m²</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1">Qiraja Mesatare Mujore</div>
          <div className="text-2xl font-black text-[#0B192C]">
            {stats.nationalAvgRentMonthly !== null
              ? `${stats.nationalAvgRentMonthly.toLocaleString('sq-AL')} €/muaj`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Nga shpalljet aktive me qira</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1">Komuna me Shpallje</div>
          <div className="text-2xl font-black text-[#0B192C]">{stats.activeMunicipalitiesCount} / 38</div>
          <div className="text-[11px] text-slate-400 mt-1">Mbulim në gjithë Kosovën</div>
        </div>
      </div>

      {/* Interactive Estimator */}
      <MarketEstimator municipalities={stats.municipalities} />

      {/* Municipality Breakdown Table */}
      <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-[#0B192C] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              <span>Çmimet Mesatare sipas Komunave</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Vlerat me etiketë jeshile llogariten direkt nga shpalljet reale; të tjerat janë referencë tregu.
            </p>
          </div>
          <Link
            href="/komuna"
            className="text-xs font-bold text-emerald-600 hover:underline self-start sm:self-auto"
          >
            Shiko të gjitha komunat →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <th className="py-3.5 px-5 font-bold">Komuna</th>
                <th className="py-3.5 px-4 font-bold">Shpallje</th>
                <th className="py-3.5 px-4 font-bold">Mesatarja Shitje (€/m²)</th>
                <th className="py-3.5 px-4 font-bold">Qiraja Mesatare (€/muaj)</th>
                <th className="py-3.5 px-5 font-bold text-right">Veprimi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.municipalities.map((m) => {
                const saleDisplay = m.avgSalePricePerM2 ?? m.referenceSalePricePerM2;
                const rentDisplay = m.avgRentMonthly ?? m.referenceRentMonthly;
                return (
                  <tr key={m.municipalityId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <Link
                        href={`/komuna/${m.municipalityId}`}
                        className="font-bold text-[#0B192C] hover:text-emerald-600 inline-flex items-center gap-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{m.municipalityName}</span>
                      </Link>
                      <div className="text-[11px] text-slate-400 pl-5">{m.region}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {m.totalCount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {saleDisplay !== null ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {saleDisplay.toLocaleString('sq-AL')} €/m²
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              m.avgSalePricePerM2 !== null
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {m.avgSalePricePerM2 !== null ? 'Live' : 'Ref.'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {rentDisplay !== null ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {rentDisplay.toLocaleString('sq-AL')} €/muaj
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              m.avgRentMonthly !== null
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {m.avgRentMonthly !== null ? 'Live' : 'Ref.'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        href={`/komuna/${m.municipalityId}`}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0B192C] hover:text-white text-slate-700 font-bold transition-colors"
                      >
                        Shiko Pronat
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default function StatistikaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Analiza e Tregut • Kosovë</span>
          </div>
          <h1 className="text-3xl font-black text-[#0B192C] tracking-tight">
            Çmimi Mesatar për m² &amp; Statistikat e Tregut
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Ndiqni çmimet mesatare të pasurive të paluajtshme në të gjitha komunat e Kosovës dhe vlerësoni pronën tuaj.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 text-xs text-slate-500">
              Duke llogaritur statistikat e tregut...
            </div>
          }
        >
          <MarketStatsContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
