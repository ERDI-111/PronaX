import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { KOSOVO_MUNICIPALITIES, getMunicipality } from '@/lib/locations/kosovo-data';
import { PaymentStore } from '@/lib/payments/store';
import { SEO_CATEGORY_CONFIGS } from '@/lib/seo/komuna-seo';
import { MapPin, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Prona sipas Komunave të Kosovës (38 Komuna)',
  description:
    'Shfletoni banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në të gjitha 38 komunat e Republikës së Kosovës.',
  alternates: { canonical: '/komuna' },
  openGraph: {
    title: 'Prona sipas Komunave të Kosovës | PronaX',
    description:
      'Gjej prona në Prishtinë, Prizren, Pejë, Gjakovë, Mitrovicë, Ferizaj, Gjilan dhe të gjitha komunat e Kosovës.',
    url: '/komuna',
  },
};

async function MunicipalitiesDirectoryContent() {
  await connection();
  const allProperties = await PaymentStore.getMarketStatsListings().catch(() => []);
  const countsByMuni: Record<string, number> = {};
  for (const prop of allProperties) {
    const muni = getMunicipality(prop.municipality_id || '');
    if (muni) {
      countsByMuni[muni.id] = (countsByMuni[muni.id] || 0) + 1;
    }
  }

  const regions = Array.from(new Set(KOSOVO_MUNICIPALITIES.map((m) => m.region)));

  return (
    <div className="space-y-8">
      {regions.map((region) => {
        const munis = KOSOVO_MUNICIPALITIES.filter((m) => m.region === region);
        return (
          <section key={region} className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
            <h2 className="text-lg font-black text-[#0B192C] mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Rajoni {region}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {munis.map((m) => {
                const count = countsByMuni[m.id] || 0;
                return (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/komuna/${m.id}`}
                        className="text-sm font-bold text-[#0B192C] hover:text-emerald-700 transition-colors flex items-center gap-1.5"
                      >
                        <span>{m.name}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600">
                        {count} prona
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SEO_CATEGORY_CONFIGS.slice(0, 4).map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/komuna/${m.id}/${cat.slug}`}
                          className="text-[11px] font-medium text-slate-600 hover:text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-slate-200/80"
                        >
                          {cat.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default function KomunatPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 max-w-2xl">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
            Tregu i Pronave në Kosovë
          </div>
          <h1 className="text-3xl font-black text-[#0B192C] tracking-tight">
            Prona në të gjitha 38 Komunat e Kosovës
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Zgjidhni komunën për të parë banesat, shtëpitë, trojet dhe lokalet afariste në shitje ose me qira.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 text-xs text-slate-500">
              Duke ngarkuar komunat...
            </div>
          }
        >
          <MunicipalitiesDirectoryContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
