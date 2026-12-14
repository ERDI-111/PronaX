import React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, MapPin, PlusCircle, Search, TrendingUp } from 'lucide-react';
import type { Municipality } from '@/lib/locations/kosovo-data';
import type { PropertySummary } from '@/lib/payments/types';
import { SEO_CATEGORY_CONFIGS, type SeoCategoryConfig } from '@/lib/seo/komuna-seo';
import { getSiteUrl } from '@/lib/seo/site-url';
import TrustBadge from '@/components/property/TrustBadge';
import PropertyMediaBadges from '@/components/media/PropertyMediaBadges';
import PropertyCardLink from '@/components/media/PropertyCardLink';
import { hasPanoramaTour, splitPropertyImages } from '@/lib/media/panorama';
import { getPropertyVideoSources } from '@/lib/media/video';

interface KomunaListingsViewProps {
  municipality: Municipality;
  categoryConfig?: SeoCategoryConfig;
  properties: PropertySummary[];
  allMunicipalityCount: number;
}

export default function KomunaListingsView({
  municipality,
  categoryConfig,
  properties,
  allMunicipalityCount,
}: KomunaListingsViewProps) {
  const baseUrl = getSiteUrl();

  // Compute average price per m² from listings with valid price and area
  const withArea = properties.filter((p) => Number(p.price) > 0 && Number(p.area_m2) > 0);
  const avgPricePerM2 =
    withArea.length > 0
      ? Math.round(
          withArea.reduce((sum, p) => sum + Number(p.price) / Number(p.area_m2), 0) /
            withArea.length
        )
      : null;

  const pageTitle = categoryConfig
    ? `${categoryConfig.label} në ${municipality.name}`
    : `Prona në ${municipality.name}`;

  const breadcrumbItems = [
    { name: 'Ballina', item: baseUrl },
    { name: 'Komunat', item: `${baseUrl}/komuna` },
    { name: municipality.name, item: `${baseUrl}/komuna/${municipality.id}` },
    ...(categoryConfig
      ? [
          {
            name: categoryConfig.label,
            item: `${baseUrl}/komuna/${municipality.id}/${categoryConfig.slug}`,
          },
        ]
      : []),
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: b.name,
      item: b.item,
    })),
  };

  const searchFallbackHref = categoryConfig
    ? `/prona?komuna=${encodeURIComponent(municipality.name)}&tipi=${categoryConfig.tipi}${
        categoryConfig.category ? `&kategoria=${encodeURIComponent(categoryConfig.category)}` : ''
      }`
    : `/prona?komuna=${encodeURIComponent(municipality.name)}`;

  return (
    <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-5">
        <Link href="/" className="hover:text-emerald-600 transition-colors">
          Ballina
        </Link>
        <span>/</span>
        <Link href="/komuna" className="hover:text-emerald-600 transition-colors">
          Komunat
        </Link>
        <span>/</span>
        {categoryConfig ? (
          <>
            <Link
              href={`/komuna/${municipality.id}`}
              className="hover:text-emerald-600 transition-colors"
            >
              {municipality.name}
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-800">{categoryConfig.label}</span>
          </>
        ) : (
          <span className="font-semibold text-slate-800">{municipality.name}</span>
        )}
      </nav>

      {/* Hero / Market Header */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              <MapPin className="w-3.5 h-3.5" />
              <span>Rajoni {municipality.region} • Kosovë</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {categoryConfig
                ? `Shfletoni ofertat aktive për ${categoryConfig.pluralLabel} në komunën e ${municipality.name}s. Krahaso çmimet, sipërfaqet dhe kontakto direkt pronarët ose agjencitë në PronaX.`
                : `Zbuloni banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në komunën e ${municipality.name}s. Publiko shpalljen tënde falas në PronaX.`}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center min-w-[115px]">
              <div className="text-xl font-black text-[#0B192C]">{properties.length}</div>
              <div className="text-[11px] font-semibold text-slate-500">Shpallje Aktive</div>
            </div>
            {avgPricePerM2 !== null && (
              <div className="px-4 py-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center min-w-[130px]">
                <div className="text-xl font-black text-emerald-700 flex items-center justify-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>{avgPricePerM2.toLocaleString('sq-AL')} €</span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-700/80">Mesatarja / m²</div>
              </div>
            )}
            <Link
              href={searchFallbackHref}
              className="px-4 py-3 rounded-2xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Filtro &amp; Ruaj Kërkimin</span>
            </Link>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Kategoritë në {municipality.name} ({allMunicipalityCount} gjithsej)
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/komuna/${municipality.id}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border ${
                !categoryConfig
                  ? 'bg-[#0B192C] text-white border-[#0B192C]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Të gjitha
            </Link>
            {SEO_CATEGORY_CONFIGS.map((cat) => {
              const active = categoryConfig?.slug === cat.slug;
              return (
                <Link
                  key={cat.slug}
                  href={`/komuna/${municipality.id}/${cat.slug}`}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Properties Grid */}
      {properties.length === 0 ? (
        <section className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-slate-200/80 shadow-sm space-y-4 mb-8">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">
            Ende nuk ka shpallje aktive për këtë filtër në {municipality.name}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Mund të shfletoni të gjitha pronat në {municipality.name}, të ruani kërkimin për t&apos;u njoftuar me email sapo të shtohet një pronë, ose të publikoni pronën tuaj falas.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={searchFallbackHref}
              className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Ruaj Kërkimin për Njoftim</span>
            </Link>
            <Link
              href="/publiko"
              prefetch={false}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Publiko Pronë Falas</span>
            </Link>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {properties.map((p) => {
            const cover = splitPropertyImages(p.images, p.cover_image).galleryImages[0] || null;
            const videoSources = getPropertyVideoSources(p);
            return (
              <PropertyCardLink
                key={p.id}
                href={`/prona/${p.id}`}
                preview={{
                  id: p.id,
                  title: p.title,
                  price: Number(p.price) || 0,
                  currency: p.currency || 'EUR',
                  listing_type: p.listing_type,
                  property_type: p.property_type,
                  municipality_id: p.municipality_id,
                  municipality_name: municipality.name,
                  settlement_id: p.settlement_id,
                  settlement_name: p.settlement_id || '',
                  area_m2: Number(p.area_m2) || 0,
                  bedrooms: p.bedrooms ?? null,
                  bathrooms: p.bathrooms ?? null,
                  cover_image: cover || p.cover_image || undefined,
                  images: cover ? [cover] : [],
                  owner_type: p.owner_type,
                  has_360: hasPanoramaTour(p.images),
                  has_video: videoSources.hasAnyVideo,
                  is_reel: videoSources.isReel,
                }}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-52 bg-slate-100 overflow-hidden">
                  {cover ? (
                    <img
                      src={cover}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                      <Building2 className="w-10 h-10 opacity-40" />
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                        p.listing_type === 'shitje'
                          ? 'bg-[#0B192C]/90 text-white'
                          : 'bg-emerald-600/90 text-white'
                      }`}
                    >
                      {p.listing_type === 'shitje' ? 'Në Shitje' : 'Me Qira'}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 text-[10px] font-bold shadow-sm">
                      {p.property_type}
                    </span>
                  </div>
                  <PropertyMediaBadges
                    has360={hasPanoramaTour(p.images)}
                    hasVideo={videoSources.hasAnyVideo}
                    isReel={videoSources.isReel}
                    className="absolute bottom-3 left-3 z-10"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                      {p.title}
                    </h2>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-500 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {p.settlement_id ? `${p.settlement_id}, ` : ''}
                          {municipality.name}
                        </span>
                      </div>
                      <TrustBadge ownerType={p.owner_type} compact className="shrink-0" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <span className="text-lg font-black text-[#0B192C]">
                        {Number(p.price || 0).toLocaleString('sq-AL')} €
                      </span>
                      {p.listing_type === 'qira' && (
                        <span className="text-xs text-slate-400 font-medium">/muaj</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span>{p.area_m2 || 0} m²</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                  </div>
                </div>
              </PropertyCardLink>
            );
          })}
        </section>
      )}

      {/* Settlements / Neighborhoods in Municipality */}
      {municipality.settlements.length > 0 && (
        <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm mb-8">
          <h2 className="text-sm font-black text-[#0B192C] mb-3">
            Lagjet dhe vendbanimet kryesore në {municipality.name}
          </h2>
          <div className="flex flex-wrap gap-2">
            {municipality.settlements.map((s) => (
              <Link
                key={s.id}
                href={`/prona?komuna=${encodeURIComponent(municipality.name)}&q=${encodeURIComponent(s.name)}`}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200 text-xs font-medium transition-colors"
              >
                {s.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
