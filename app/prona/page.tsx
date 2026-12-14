'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useFavorites } from '@/lib/favorites/useFavorites';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PropertyMediaBadges from '@/components/media/PropertyMediaBadges';
import PropertyCardLink from '@/components/media/PropertyCardLink';
import { hasPanoramaTour, splitPropertyImages } from '@/lib/media/panorama';
import { getPropertyVideoSources } from '@/lib/media/video';
import { 
  KOSOVO_MUNICIPALITIES, 
  PROPERTY_CATEGORIES, 
  getMunicipality 
} from '@/lib/locations/kosovo-data';
import type { MapPropertyItem } from '@/components/map/KosovoInteractiveMap';

const KosovoInteractiveMap = dynamic(
  () => import('@/components/map/KosovoInteractiveMap'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-xs text-slate-500">
        Duke ngarkuar hartën interaktive...
      </div>
    ),
  }
);
import { 
  Search, 
  SlidersHorizontal, 
  LayoutGrid, 
  List, 
  Map as MapIcon, 
  Building2, 
  MapPin, 
  Euro, 
  Heart, 
  Share2, 
  ArrowRight,
  Filter,
  CheckCircle2,
  X,
  Bell
} from 'lucide-react';
import SaveSearchModal from '@/components/search/SaveSearchModal';
import TrustBadge from '@/components/property/TrustBadge';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import { translateCategory } from '@/lib/i18n/translations';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang, t } = useLanguage();

  // Filters state
  const [searchKeyword, setSearchKeyword] = useState<string>(searchParams.get('q') || '');
  const [listingType, setListingType] = useState<string>(
    searchParams.get('tipi') || searchParams.get('listing_type') || 'te-gjitha'
  );
  const [propertyType, setPropertyType] = useState<string>(
    searchParams.get('kategoria') || searchParams.get('type') || 'te-gjitha'
  );
  const [municipality, setMunicipality] = useState<string>(
    searchParams.get('komuna') || searchParams.get('municipality') || 'te-gjitha'
  );
  const [minPrice, setMinPrice] = useState<string>(
    searchParams.get('cmimi_min') || searchParams.get('cmimiMin') || searchParams.get('min_price') || ''
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    searchParams.get('cmimi_max') || searchParams.get('cmimiMax') || searchParams.get('max_price') || ''
  );
  const [ownerTypeFilter, setOwnerTypeFilter] = useState<string>(
    searchParams.get('pronari') || 'te-gjitha'
  );
  const [sortBy, setSortBy] = useState<string>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  // Properties data
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { favoriteIds: favorites, toggleFavorite } = useFavorites();
  const [selectedMapProperty, setSelectedMapProperty] = useState<MapPropertyItem | null>(null);
  const prevTextFiltersRef = React.useRef({ searchKeyword, minPrice, maxPrice });

  useEffect(() => {
    const prev = prevTextFiltersRef.current;
    const textFilterChanged =
      prev.searchKeyword !== searchKeyword ||
      prev.minPrice !== minPrice ||
      prev.maxPrice !== maxPrice;
    prevTextFiltersRef.current = { searchKeyword, minPrice, maxPrice };

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchKeyword.trim()) params.set('q', searchKeyword.trim());
        if (listingType && listingType !== 'te-gjitha') params.set('tipi', listingType);
        if (propertyType && propertyType !== 'te-gjitha') params.set('kategoria', propertyType);
        if (municipality && municipality !== 'te-gjitha') params.set('komuna', municipality);
        if (minPrice) params.set('cmimi_min', minPrice);
        if (maxPrice) params.set('cmimi_max', maxPrice);
        if (ownerTypeFilter && ownerTypeFilter !== 'te-gjitha') params.set('pronari', ownerTypeFilter);
        if (sortBy) params.set('sort', sortBy);

        const res = await fetch(`/api/properties/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (data && Array.isArray(data.properties)) {
          setProperties(data.properties);
        } else {
          setProperties([]);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Failed to load properties:', err);
          setProperties([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, textFilterChanged ? 180 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchKeyword, listingType, propertyType, municipality, minPrice, maxPrice, ownerTypeFilter, sortBy]);

  // Filter logic
  const filtered = properties.filter((p) => {
    if (listingType !== 'te-gjitha' && p.listing_type !== listingType) return false;
    if (propertyType !== 'te-gjitha') {
      const pTypeNorm = String(p.property_type || '').toLowerCase();
      const targetNorm = propertyType.toLowerCase();
      if (pTypeNorm !== targetNorm && !pTypeNorm.includes(targetNorm)) return false;
    }
    if (municipality !== 'te-gjitha') {
      const targetMuni = getMunicipality(municipality);
      const propMuni = getMunicipality(p.municipality_name || p.municipality_id || '');
      const sameName = targetMuni && propMuni && targetMuni.id === propMuni.id;
      const directMatch =
        String(p.municipality_id || '').toLowerCase() === municipality.toLowerCase() ||
        String(p.municipality_name || '').toLowerCase() === municipality.toLowerCase();
      if (!sameName && !directMatch) return false;
    }
    if (minPrice && p.price < parseFloat(minPrice)) return false;
    if (maxPrice && p.price > parseFloat(maxPrice)) return false;
    if (ownerTypeFilter !== 'te-gjitha') {
      const pOwner = p.owner_type || 'privat';
      if (pOwner !== ownerTypeFilter) return false;
    }
    if (searchKeyword.trim()) {
      const needle = searchKeyword.trim().toLowerCase();
      const hay = `${p.title || ''} ${p.description || ''} ${p.municipality_name || p.municipality_id || ''} ${p.settlement_name || p.settlement_id || ''}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const mapProperties: MapPropertyItem[] = filtered.map((p) => {
    const muniMeta = getMunicipality(p.municipality_name || p.municipality_id || '');
    return {
      id: p.id,
      title: p.title,
      price: Number(p.price) || 0,
      listing_type: p.listing_type === 'qira' ? 'qira' : 'shitje',
      property_type: p.property_type || 'Pronë',
      municipality_name: p.municipality_name || muniMeta?.name || p.municipality_id || '',
      settlement_name: p.settlement_name || p.settlement_id || '',
      lat: Number(p.lat) || muniMeta?.lat || 42.6629,
      lng: Number(p.lng) || muniMeta?.lng || 21.1655,
      area_m2: Number(p.area_m2) || 0,
      bedrooms: p.bedrooms ?? null,
      cover_image: p.cover_image || (p.images && p.images[0]) || '/images/cities/prishtine.jpg',
      status: p.status || 'published',
    };
  });

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          {/* Sale / Rent Switch */}
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setListingType('te-gjitha')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                listingType === 'te-gjitha' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.all')}
            </button>
            <button
              onClick={() => setListingType('shitje')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                listingType === 'shitje' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.sale')}
            </button>
            <button
              onClick={() => setListingType('qira')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                listingType === 'qira' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.rent')}
            </button>
          </div>

          {/* Direct Owner / Agency Trust Filter */}
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setOwnerTypeFilter('te-gjitha')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                ownerTypeFilter === 'te-gjitha' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.all')}
            </button>
            <button
              type="button"
              onClick={() => setOwnerTypeFilter('privat')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                ownerTypeFilter === 'privat' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.directOwner')}
            </button>
            <button
              type="button"
              onClick={() => setOwnerTypeFilter('agjenci')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                ownerTypeFilter === 'agjenci' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('filter.agency')}
            </button>
          </div>

          {/* View Mode Toggle: Grid, List, Map */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Pamja Rrjetë"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Pamja Listë"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'map' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Pamja Hartë"
            >
              <MapIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">{t('filter.keyword')}</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder={t('filter.keywordPlaceholder')}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">{t('filter.municipality')}</label>
            <select
              value={municipality}
              onChange={(e) => setMunicipality(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="te-gjitha">{t('filter.allMunicipalities')}</option>
              {KOSOVO_MUNICIPALITIES.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">{t('filter.propertyType')}</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="te-gjitha">{t('filter.allCategories')}</option>
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.label}>
                  {translateCategory(c.label, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">{t('filter.minPrice')}</label>
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="psh. 50,000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">{t('filter.maxPrice')}</label>
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="psh. 250,000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
        </div>
      </div>

      {/* Active Results Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 mb-6 px-1">
        <span>{t('filter.foundPrefix')} <strong>{filtered.length}</strong> {t('filter.foundSuffix')}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSaveModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{t('filter.saveSearch')}</span>
          </button>
          <div className="flex items-center gap-2">
            <span>{t('filter.sortBy')}</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="border-0 bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="newest">{t('filter.sortNewest')}</option>
              <option value="price_asc">{t('filter.sortPriceAsc')}</option>
              <option value="price_desc">{t('filter.sortPriceDesc')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* VIEW: MAP VIEW */}
      {viewMode === 'map' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
          <div className="h-[520px] relative">
            <KosovoInteractiveMap
              properties={mapProperties}
              selectedProperty={selectedMapProperty}
              onSelectProperty={(prop) => setSelectedMapProperty(prop)}
              targetMunicipalityCoords={
                municipality !== 'te-gjitha'
                  ? (() => {
                      const m = getMunicipality(municipality);
                      return m ? { lat: m.lat, lng: m.lng } : null;
                    })()
                  : null
              }
            />

            {selectedMapProperty && (
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-[500] bg-white text-slate-900 rounded-2xl p-3.5 flex items-center gap-3 shadow-2xl border border-slate-200">
                <img
                  src={selectedMapProperty.cover_image}
                  alt={selectedMapProperty.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0 text-xs">
                  <span className="font-black text-slate-900 block truncate">{selectedMapProperty.title}</span>
                  <span className="text-slate-500 text-[11px] block">
                    {selectedMapProperty.municipality_name} • {selectedMapProperty.area_m2} m²
                  </span>
                  <span className="text-emerald-700 font-bold block mt-0.5">
                    {selectedMapProperty.price.toLocaleString()} €
                  </span>
                </div>
                <PropertyCardLink
                  href={`/prona/${selectedMapProperty.id}`}
                  preview={{
                    id: selectedMapProperty.id,
                    title: selectedMapProperty.title,
                    price: Number(selectedMapProperty.price) || 0,
                    currency: 'EUR',
                    listing_type: selectedMapProperty.listing_type,
                    property_type: selectedMapProperty.property_type,
                    municipality_id: selectedMapProperty.municipality_name,
                    municipality_name: selectedMapProperty.municipality_name,
                    settlement_id: selectedMapProperty.settlement_name,
                    settlement_name: selectedMapProperty.settlement_name,
                    area_m2: Number(selectedMapProperty.area_m2) || 0,
                    bedrooms: selectedMapProperty.bedrooms ?? null,
                    cover_image: selectedMapProperty.cover_image,
                    images: selectedMapProperty.cover_image ? [selectedMapProperty.cover_image] : [],
                  }}
                  className="p-2 rounded-xl bg-[#0B192C] text-white hover:bg-[#1E3E62]"
                  title="Hap pronën"
                >
                  <ArrowRight className="w-4 h-4" />
                </PropertyCardLink>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RESULTS LISTINGS */}
      {loading && filtered.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="aspect-video bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/3 bg-slate-200 rounded" />
                <div className="h-4 w-5/6 bg-slate-200 rounded" />
                <div className="h-3 w-2/3 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs">
          <Building2 className="w-14 h-14 text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">{t('filter.emptyTitle')}</h3>
          <p className="text-sm text-slate-500 mb-6 max-w-md">
            {t('filter.emptyDesc')}
          </p>
          <Link
            href="/publiko"
            prefetch={false}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-emerald-700/20 text-sm transition-all"
          >
            <span>{t('home.postFirst')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className={loading ? 'opacity-60 transition-opacity duration-150' : 'transition-opacity duration-150'}>
          {/* VIEW: GRID VIEW */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => {
                const cardCover = splitPropertyImages(p.images, p.cover_image).galleryImages[0] || '/images/cities/prishtine.jpg';
                const cardHas360 = Boolean(p.has_360) || hasPanoramaTour(p.images);
                const cardHasVideo = Boolean(p.has_video) || getPropertyVideoSources(p).hasAnyVideo;
                const cardIsReel = Boolean(p.is_reel) || getPropertyVideoSources(p).isReel;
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
                    municipality_name: p.municipality_name || p.municipality_id,
                    settlement_id: p.settlement_id,
                    settlement_name: p.settlement_name || p.settlement_id || '',
                    area_m2: Number(p.area_m2) || 0,
                    bedrooms: p.bedrooms ?? null,
                    bathrooms: p.bathrooms ?? null,
                    cover_image: cardCover,
                    images: [cardCover],
                    owner_type: p.owner_type,
                    has_360: cardHas360,
                    has_video: cardHasVideo,
                    is_reel: cardIsReel,
                  }}
                  className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    <img
                      src={cardCover}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg shadow">
                      {p.listing_type === 'shitje' ? t('filter.sale') : t('filter.rent')}
                    </span>
                    <PropertyMediaBadges
                      has360={cardHas360}
                      hasVideo={cardHasVideo}
                      isReel={cardIsReel}
                      className="absolute bottom-3 left-3 z-10"
                    />
                    
                    <button
                      onClick={(e) => toggleFavorite(p.id, e)}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-colors ${
                        favorites.includes(p.id) ? 'bg-red-500 text-white' : 'bg-slate-900/40 text-white hover:bg-slate-900/70'
                      }`}
                      title="Ruaj te favoritet"
                    >
                      <Heart className={`w-4 h-4 ${favorites.includes(p.id) ? 'fill-current' : ''}`} />
                    </button>

                    <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur text-white font-black text-base px-3 py-1 rounded-xl">
                      {p.price.toLocaleString()} €
                    </div>
                  </div>

                  <div className="p-5 space-y-2 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{p.settlement_id ? `${p.settlement_id}, ` : ''}{p.municipality_id}</span>
                      </div>
                      <TrustBadge ownerType={p.owner_type} compact className="shrink-0" />
                    </div>

                    <h3 className="font-bold text-sm text-[#0B192C] line-clamp-2 leading-snug group-hover:text-emerald-600 transition-colors">
                      {p.title}
                    </h3>

                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600 font-semibold">
                      <span>{p.area_m2} m²</span>
                      <span>•</span>
                      <span>{translateCategory(p.property_type, lang)}</span>
                      {p.bedrooms > 0 && (
                        <>
                          <span>•</span>
                          <span>{p.bedrooms} {t('filter.rooms')}</span>
                        </>
                      )}
                    </div>
                  </div>
                </PropertyCardLink>
                );
              })}
            </div>
          )}

          {/* VIEW: LIST VIEW */}
          {viewMode === 'list' && (
            <div className="space-y-4">
              {filtered.map((p) => {
                const listCover = p.cover_image || (p.images && p.images[0]) || '/images/cities/prishtine.jpg';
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
                    municipality_name: p.municipality_name || p.municipality_id,
                    settlement_id: p.settlement_id,
                    settlement_name: p.settlement_name || p.settlement_id || '',
                    area_m2: Number(p.area_m2) || 0,
                    bedrooms: p.bedrooms ?? null,
                    bathrooms: p.bathrooms ?? null,
                    cover_image: listCover,
                    images: [listCover],
                    owner_type: p.owner_type,
                    has_360: Boolean(p.has_360),
                    has_video: Boolean(p.has_video),
                    is_reel: Boolean(p.is_reel),
                  }}
                  className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-5 items-center group"
                >
                  <div className="w-full sm:w-56 aspect-video sm:aspect-square rounded-2xl overflow-hidden bg-slate-100 relative flex-shrink-0">
                    <img
                      src={listCover}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 left-2 bg-emerald-600 text-white font-bold text-[10px] uppercase px-2 py-0.5 rounded">
                      {p.listing_type === 'shitje' ? t('filter.saleShort') : t('filter.rentShort')}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{p.settlement_id ? `${p.settlement_id}, ` : ''}{p.municipality_id} (Kosovë)</span>
                    </div>

                    <h3 className="font-bold text-base text-[#0B192C] leading-snug group-hover:text-emerald-600 transition-colors">
                      {p.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-slate-600 font-semibold">
                      <span>{p.area_m2} m²</span>
                      <span>•</span>
                      <span>{p.property_type}</span>
                      <span>•</span>
                      <span>{p.bathrooms} Banjo</span>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 sm:pl-4 sm:border-l sm:border-slate-100 w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
                    <span className="text-xl font-black text-[#0B192C]">{p.price.toLocaleString()} €</span>
                    <span className="text-xs font-bold text-emerald-600 group-hover:underline flex items-center gap-1 mt-2">
                      <span>Shiko Detajet</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </PropertyCardLink>
                );
              })}
            </div>
          )}
        </div>
      )}

      <SaveSearchModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        filters={{
          q: searchKeyword.trim() || undefined,
          tipi: listingType === 'shitje' || listingType === 'qira' ? listingType : undefined,
          kategoria: propertyType !== 'te-gjitha' ? propertyType : undefined,
          komuna: municipality !== 'te-gjitha' ? municipality : undefined,
          cmimi_min: minPrice ? Number(minPrice) : undefined,
          cmimi_max: maxPrice ? Number(maxPrice) : undefined,
        }}
      />
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <Suspense fallback={<div className="p-12 text-center text-xs text-slate-500">Duke ngarkuar kërkimin...</div>}>
        <SearchPageContent />
      </Suspense>
      <Footer />
    </div>
  );
}
