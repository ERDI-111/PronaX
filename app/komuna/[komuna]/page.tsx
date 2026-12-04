import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import KomunaListingsView from '@/components/seo/KomunaListingsView';
import { PaymentStore } from '@/lib/payments/store';
import {
  filterPropertiesForMunicipality,
  resolveSeoMunicipality,
} from '@/lib/seo/komuna-seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ komuna: string }>;
}): Promise<Metadata> {
  const { komuna } = await params;
  const municipality = resolveSeoMunicipality(komuna);
  if (!municipality) {
    return {
      title: 'Komuna nuk u gjet',
      robots: { index: false, follow: false },
    };
  }

  const title = `Prona në ${municipality.name} — Banesa, Shtëpi dhe Troje`;
  const description = `Shfletoni banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në ${municipality.name}, Kosovë. Publiko falas në PronaX.`;

  return {
    title,
    description,
    alternates: { canonical: `/komuna/${municipality.id}` },
    openGraph: {
      title: `${title} | PronaX`,
      description,
      url: `/komuna/${municipality.id}`,
    },
  };
}

async function MunicipalityPageContent({
  params,
}: {
  params: Promise<{ komuna: string }>;
}) {
  await connection();
  const { komuna } = await params;
  const municipality = resolveSeoMunicipality(komuna);
  if (!municipality) notFound();

  const allProperties = await PaymentStore.getPublicProperties().catch(() => []);
  const { municipalityListings } = filterPropertiesForMunicipality(allProperties, municipality);

  return (
    <KomunaListingsView
      municipality={municipality}
      properties={municipalityListings}
      allMunicipalityCount={municipalityListings.length}
    />
  );
}

export default function KomunaDetailPage({
  params,
}: {
  params: Promise<{ komuna: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <Suspense
        fallback={
          <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-16 text-center text-xs text-slate-500">
            Duke ngarkuar pronat e komunës...
          </div>
        }
      >
        <MunicipalityPageContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
