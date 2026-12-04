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
  resolveSeoCategory,
  resolveSeoMunicipality,
} from '@/lib/seo/komuna-seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ komuna: string; kategoria: string }>;
}): Promise<Metadata> {
  const { komuna, kategoria } = await params;
  const municipality = resolveSeoMunicipality(komuna);
  const categoryConfig = resolveSeoCategory(kategoria);

  if (!municipality || !categoryConfig) {
    return {
      title: 'Faqja nuk u gjet',
      robots: { index: false, follow: false },
    };
  }

  const title = `${categoryConfig.label} në ${municipality.name}`;
  const description = `Gjej ${categoryConfig.pluralLabel} në komunën e ${municipality.name}s, Kosovë. Çmime reale, foto dhe kontakt direkt me pronarët në PronaX.`;

  return {
    title,
    description,
    alternates: { canonical: `/komuna/${municipality.id}/${categoryConfig.slug}` },
    openGraph: {
      title: `${title} | PronaX Kosovë`,
      description,
      url: `/komuna/${municipality.id}/${categoryConfig.slug}`,
    },
  };
}

async function MunicipalityCategoryContent({
  params,
}: {
  params: Promise<{ komuna: string; kategoria: string }>;
}) {
  await connection();
  const { komuna, kategoria } = await params;
  const municipality = resolveSeoMunicipality(komuna);
  const categoryConfig = resolveSeoCategory(kategoria);
  if (!municipality || !categoryConfig) notFound();

  const allProperties = await PaymentStore.getPublicProperties().catch(() => []);
  const { municipalityListings, filtered } = filterPropertiesForMunicipality(
    allProperties,
    municipality,
    categoryConfig
  );

  return (
    <KomunaListingsView
      municipality={municipality}
      categoryConfig={categoryConfig}
      properties={filtered}
      allMunicipalityCount={municipalityListings.length}
    />
  );
}

export default function KomunaCategoryPage({
  params,
}: {
  params: Promise<{ komuna: string; kategoria: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <Suspense
        fallback={
          <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-16 text-center text-xs text-slate-500">
            Duke ngarkuar pronat...
          </div>
        }
      >
        <MunicipalityCategoryContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
