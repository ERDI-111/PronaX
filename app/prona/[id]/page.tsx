'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageLoadingSkeleton from '@/components/ui/PageLoadingSkeleton';
import {
  MapPin, Euro, Building2, BedDouble, Bath, Layers,
  Calendar, Heart, Share2, Flag, Phone, Mail, MessageSquare,
  CheckCircle2, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight,
  Eye, Clock, ExternalLink, Home, Square, Thermometer, Car,
  Wind, Zap, TreePine, Maximize2, X, Star, Scale, Compass, Film, Pencil, Trash2, Sofa
} from 'lucide-react';
import { useCompare } from '@/lib/compare/CompareContext';
import type { PropertyMarketComparison } from '@/lib/market/stats';
import { buildViberUrl, buildWhatsAppUrl } from '@/lib/utils/phone';
import BookViewingModal from '@/components/property/BookViewingModal';
import TrustBadge from '@/components/property/TrustBadge';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import { useAuth } from '@/lib/auth/AuthProvider';
import { useFavorites } from '@/lib/favorites/useFavorites';
import { AIMarketInsightsCard } from '@/components/ai';
import PropertyVideoSection from '@/components/PropertyVideoSection';
import VirtualTour360Viewer from '@/components/media/VirtualTour360Viewer';
import { splitPropertyImages } from '@/lib/media/panorama';
import { getPropertyVideoSources } from '@/lib/media/video';
import { extractExtraSpecs } from '@/lib/media/specs';
import { fetchPropertyDetailFast, getPropertyPreview } from '@/lib/media/preview-cache';
import { getMunicipality } from '@/lib/locations/kosovo-data';
import type { MapPropertyItem } from '@/components/map/KosovoInteractiveMap';

const KosovoInteractiveMap = dynamic(
  () => import('@/components/map/KosovoInteractiveMap'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-72 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-xs text-slate-500">
        Duke ngarkuar hartën...
      </div>
    ),
  }
);

const MOCK_PROPERTIES: Record<string, any> = {};

function formatPrice(price: number, listingType: string, currency: string) {
  const formatted = price.toLocaleString('sq-AL');
  return listingType === 'qira' ? `${formatted} ${currency}/muaj` : `${formatted} ${currency}`;
}

function formatDate(dateStr: string) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('sq-AL', { day: '2-digit', month: 'long', year: 'numeric' });
}

function PropertyDetailContent() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params?.id as string;

  const [property, setProperty] = useState<any | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullDetailsLoading, setFullDetailsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const comparisonLoadedRef = React.useRef(false);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFavorited = property ? isFavorite(property.id) : false;
  const [copied, setCopied] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSenderName, setContactSenderName] = useState('');
  const [contactSenderEmail, setContactSenderEmail] = useState('');
  const [contactSenderPhone, setContactSenderPhone] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [marketComparison, setMarketComparison] = useState<PropertyMarketComparison | null>(null);
  const [showViewingModal, setShowViewingModal] = useState(false);
  const { user: currentUser } = useAuth();
  const [deletingProperty, setDeletingProperty] = useState(false);

  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const { t } = useLanguage();
  const compared = property ? isInCompare(property.id) : false;

  const handleDeleteOwnedProperty = async () => {
    if (!property?.id) return;
    if (!confirm(`A jeni i sigurt që dëshironi ta fshini pronën "${property.title}"?`)) return;
    setDeletingProperty(true);
    try {
      const res = await fetch(`/api/properties/${encodeURIComponent(property.id)}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/dashboard/pronat');
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Nuk u arrit fshirja e pronës.');
      }
    } catch {
      alert('Ndodhi një gabim gjatë fshirjes së pronës.');
    } finally {
      setDeletingProperty(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    comparisonLoadedRef.current = false;
    setNotFound(false);
    setOwnerProfile(null);
    setMarketComparison(null);

    const cachedPreview = getPropertyPreview(propertyId);
    if (cachedPreview) {
      setProperty(cachedPreview);
      setLoading(false);
      setFullDetailsLoading(true);
    } else {
      setProperty(null);
      setLoading(true);
      setFullDetailsLoading(true);
    }

    async function load() {
      try {
        const found = MOCK_PROPERTIES[propertyId];
        if (found) {
          if (!cancelled) {
            setProperty(found);
            setLoading(false);
            setFullDetailsLoading(false);
          }
          return;
        }

        const { ok, data } = await fetchPropertyDetailFast(propertyId);
        if (cancelled) return;

        if (ok && data?.property) {
          setProperty(data.property);
          if (data.ownerProfile) setOwnerProfile(data.ownerProfile);
          if ('comparison' in data) {
            comparisonLoadedRef.current = true;
            setMarketComparison(data.comparison ?? null);
          }
        } else {
          setProperty(null);
          setNotFound(true);
        }
      } catch {
        if (cancelled) return;
        const bySlug = Object.values(MOCK_PROPERTIES).find((p: any) => p.slug === propertyId);
        if (bySlug) {
          setProperty(bySlug);
        } else if (!cachedPreview) {
          setNotFound(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setFullDetailsLoading(false);
        }
      }
    }

    if (propertyId) load();
    return () => {
      cancelled = true;
    };
  }, [propertyId]);

  useEffect(() => {
    if (fullDetailsLoading || comparisonLoadedRef.current) return;
    if (!property || !property.price || !property.area_m2) return;
    const komuna = property.municipality_name || property.municipality_id || '';
    if (!komuna) return;
    const tipi = property.listing_type === 'qira' ? 'qira' : 'shitje';
    fetch(
      `/api/market-stats?only_comparison=1&komuna=${encodeURIComponent(komuna)}&tipi=${tipi}&price=${property.price}&area_m2=${property.area_m2}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.comparison) setMarketComparison(data.comparison);
      })
      .catch(() => {});
  }, [property, fullDetailsLoading]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: property?.title, url });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setSendingMessage(true);
    setMessageError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactSenderName.trim() || 'Vizitor i Interesuar',
          email: contactSenderEmail.trim() || 'vizitor@pronax.online',
          phone: contactSenderPhone.trim(),
          subject: `Kërkesë për pronën: ${property?.title || propertyId}`,
          message: contactMessage.trim(),
          propertyId: property?.id || propertyId,
          propertyTitle: property?.title,
          recipientEmail: property?.owner_email || 'pronaxestate@outlook.com',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Dështoi dërgimi i mesazhit.');
      }

      setMessageSent(true);
      setContactMessage('');
    } catch (err: any) {
      setMessageError(err.message || 'Ndodhi një gabim gjatë dërgimit.');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    setReportSent(true);
    setTimeout(() => setShowReportModal(false), 2000);
  };

  const { galleryImages, panoramas } = splitPropertyImages(property?.images, property?.cover_image);
  const videoSources = getPropertyVideoSources(property);
  const { cleanDescription, featureLabels, kitchen, orientation } = extractExtraSpecs(property?.description);
  const canEditOrDelete = Boolean(
    currentUser &&
      property &&
      (currentUser.role === 'admin' ||
        (property.owner_id && (property.owner_id === currentUser.id || property.owner_id.toLowerCase() === currentUser.email?.toLowerCase())) ||
        (property.owner_email && property.owner_email.toLowerCase() === currentUser.email?.toLowerCase()))
  );

  const prevImage = () => setCurrentImageIndex(i => Math.max(0, i - 1));
  const nextImage = () => setCurrentImageIndex(i => Math.min(Math.max(0, galleryImages.length - 1), i + 1));

  if (loading) {
    return <PageLoadingSkeleton variant="detail" />;
  }

  if (notFound || !property) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h1 className="text-2xl font-black text-slate-800 mb-2">Prona nuk u gjet</h1>
            <p className="text-slate-500 mb-6">Kjo pronë nuk ekziston ose ka qenë e hequr.</p>
            <Link href="/prona" className="bg-[#0B192C] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#162436] transition-colors">
              ← Kthehu te Prona
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const images = galleryImages;
  const isForSale = property.listing_type === 'shitje';
  const relatedProperties = Object.values(MOCK_PROPERTIES)
    .filter((p: any) => p.id !== property.id && p.listing_type === property.listing_type)
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Header />

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
          <button className="absolute top-4 right-4 text-white hover:text-slate-300 p-2 rounded-full bg-white/10" onClick={() => setLightboxOpen(false)}>
            <X className="w-6 h-6" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            disabled={currentImageIndex === 0}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <img
            src={images[currentImageIndex]}
            alt={property.title}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            disabled={currentImageIndex === images.length - 1}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {currentImageIndex + 1} / {images.length}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowReportModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-black text-slate-900 dark:text-white text-lg mb-4 flex items-center gap-2">
              <Flag className="w-5 h-5 text-rose-500" /> Raportoni Pronën
            </h3>
            {reportSent ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-700 dark:text-slate-300">Raporti u dërgua. Faleminderit!</p>
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <select
                  value={reportReason}
                  onChange={e => setReportReason(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-slate-50 dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Zgjidhni arsyen...</option>
                  <option value="fake">Pronë e rreme / skamuese</option>
                  <option value="duplicate">Pronë e dubluar</option>
                  <option value="wrong_price">Çmim i gabuar</option>
                  <option value="sold">Prona tashmë është shitur</option>
                  <option value="wrong_location">Vendndodhja e gabuar</option>
                  <option value="other">Arsye tjetër</option>
                </select>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowReportModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">Anulo</button>
                  <button type="submit" className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-bold hover:bg-rose-500 transition-colors">Dërgo Raportin</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/" className="hover:text-emerald-600 transition-colors">Ballina</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/prona" className="hover:text-emerald-600 transition-colors">Prona</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/prona?komuna=${encodeURIComponent(property.municipality_name || property.municipality_id || '')}`} className="hover:text-emerald-600 transition-colors">{property.municipality_name || property.municipality_id}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[180px]">{property.title}</span>
          </nav>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-2 space-y-6">

              {/* Gallery */}
              <div className="relative rounded-2xl overflow-hidden shadow-lg bg-slate-900">
                <div className="relative h-72 sm:h-96 md:h-[480px] cursor-pointer" onClick={() => setLightboxOpen(true)}>
                  <img
                    src={images[currentImageIndex]}
                    alt={property.title}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`text-xs font-black px-3 py-1.5 rounded-full shadow-sm ${isForSale ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'}`}>
                      {isForSale ? 'Në Shitje' : 'Me Qira'}
                    </span>
                    {property.is_featured && (
                      <span className="text-xs font-black px-3 py-1.5 rounded-full bg-amber-500 text-white shadow-sm flex items-center gap-1">
                        <Star className="w-3 h-3" /> Premium
                      </span>
                    )}
                    {panoramas.length > 0 && (
                      <span className="text-xs font-black px-3 py-1.5 rounded-full bg-emerald-600/95 text-white shadow-sm flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5" /> 360° Tur
                      </span>
                    )}
                    {videoSources.hasAnyVideo && (
                      <span className="text-xs font-black px-3 py-1.5 rounded-full bg-slate-900/85 text-white shadow-sm flex items-center gap-1">
                        <Film className="w-3.5 h-3.5 text-emerald-400" /> {videoSources.isReel ? 'Video Reel' : 'Video'}
                      </span>
                    )}
                  </div>
                  {/* Expand button */}
                  <button className="absolute top-4 right-4 p-2 bg-black/40 text-white rounded-lg hover:bg-black/60 transition-colors backdrop-blur-sm">
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  {/* Nav arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors disabled:opacity-30 backdrop-blur-sm"
                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                        disabled={currentImageIndex === 0}
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors disabled:opacity-30 backdrop-blur-sm"
                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                        disabled={currentImageIndex === images.length - 1}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                  {/* Counter */}
                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/50 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </div>

                {/* Thumbnail strip */}
                {images.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto bg-slate-900">
                    {images.map((img: string, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${idx === currentImageIndex ? 'border-emerald-500 opacity-100' : 'border-transparent opacity-50 hover:opacity-75'}`}
                      >
                        <img src={img} alt={`Foto ${idx + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Property Video Presentation */}
              <PropertyVideoSection
                videoFileUrl={property.video_file_url}
                videoUrl={property.video_url}
              />

              {/* Interactive 360° Virtual Tour */}
              {panoramas.length > 0 && (
                <VirtualTour360Viewer scenes={panoramas} />
              )}

              {/* Title & Price */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight mb-3">
                      {property.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-500" />
                        <span>
                          {(property.settlement_name || property.settlement_id) ? `${property.settlement_name || property.settlement_id}, ` : ''}
                          {property.municipality_name || property.municipality_id}
                        </span>
                      </span>
                      {property.address && (
                        <span className="flex items-center gap-1.5">
                          <Home className="w-4 h-4 text-slate-400" />
                          {property.address}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-slate-400" />
                        {property.views?.toLocaleString()} {t('prop.views')}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                      {formatPrice(property.price, property.listing_type, property.currency)}
                    </div>
                    {property.area_m2 && (
                      <div className="text-xs text-slate-400 mt-0.5">
                        {Math.round(property.price / property.area_m2).toLocaleString()} €/m²
                      </div>
                    )}
                    {marketComparison && (
                      <Link
                        href="/statistika"
                        className={`inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-opacity hover:opacity-90 ${
                          marketComparison.verdict === 'good_deal'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : marketComparison.verdict === 'above_market'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                        title={`Mesatarja në ${marketComparison.municipalityName}: ${marketComparison.marketAvgPerM2} €/m²`}
                      >
                        {marketComparison.label}
                      </Link>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-100 dark:border-slate-700">
                  <button
                    onClick={() => property && toggleFavorite(property.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      isFavorited
                        ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                        : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                    {isFavorited ? 'Ruajtur' : 'Ruaj'}
                  </button>
                  <button
                    onClick={() => {
                      if (!property) return;
                      if (compared) {
                        removeFromCompare(property.id);
                      } else {
                        addToCompare({
                          id: property.id,
                          title: property.title,
                          price: property.price,
                          currency: property.currency,
                          listing_type: property.listing_type,
                          property_type: property.property_type,
                          municipality_name: property.municipality_name,
                          settlement_name: property.settlement_name,
                          area_m2: property.area_m2,
                          bedrooms: property.bedrooms,
                          bathrooms: property.bathrooms,
                          floor: property.floor,
                          year_built: property.year_built,
                          furnished: property.furnished,
                          heating_type: property.heating_type,
                          has_balcony: property.has_balcony,
                          has_parking: property.has_parking,
                          has_elevator: property.has_elevator,
                          cover_image: property.cover_image,
                        });
                      }
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      compared
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                    }`}
                  >
                    <Scale className="w-4 h-4" />
                    {compared ? t('prop.compared') : t('prop.compare')}
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                    {copied ? t('prop.copied') : t('prop.share')}
                  </button>
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 hover:border-rose-200 transition-all"
                  >
                    <Flag className="w-4 h-4" />
                    {t('prop.report')}
                  </button>
                  {canEditOrDelete && (
                    <>
                      <Link
                        href={`/publiko?edit=${property.id}`}
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edito Pronën</span>
                      </Link>
                      <button
                        type="button"
                        disabled={deletingProperty}
                        onClick={handleDeleteOwnedProperty}
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{deletingProperty ? 'Duke fshirë...' : 'Fshi Pronën'}</span>
                      </button>
                    </>
                  )}
                  <div className="ml-auto text-xs text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Publikuar: {formatDate(property.published_at)}
                  </div>
                </div>
              </div>

              {/* Quick Specs */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xs">
                <h2 className="text-base font-black text-slate-900 dark:text-white mb-4">{t('prop.details')}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                    <Square className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-slate-400">{t('prop.area')}</div>
                      <div className="font-black text-slate-900 dark:text-white text-sm">{property.area_m2 ?? '—'} m²</div>
                    </div>
                  </div>
                  {property.bedrooms != null && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <BedDouble className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">{t('prop.bedrooms')}</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{property.bedrooms}</div>
                      </div>
                    </div>
                  )}
                  {property.living_rooms != null && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Sofa className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Sallone</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{property.living_rooms}</div>
                      </div>
                    </div>
                  )}
                  {property.bathrooms != null && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Bath className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">{t('prop.bathrooms')}</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{property.bathrooms}</div>
                      </div>
                    </div>
                  )}
                  {property.floor != null && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Layers className="w-5 h-5 text-violet-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">{t('prop.floor')}</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">
                          {property.floor === 0 ? 'Përdhes' : `${property.floor}/${property.total_floors ?? '?'}`}
                        </div>
                      </div>
                    </div>
                  )}
                  {property.year_built && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Calendar className="w-5 h-5 text-amber-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Viti ndërtimit</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{property.year_built}</div>
                      </div>
                    </div>
                  )}
                  {property.furnished && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Home className="w-5 h-5 text-rose-400 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Mobilimi</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm capitalize">{property.furnished}</div>
                      </div>
                    </div>
                  )}
                  {property.heating_type && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Thermometer className="w-5 h-5 text-orange-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Ngrohja</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{property.heating_type}</div>
                      </div>
                    </div>
                  )}
                  {kitchen && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Home className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Kuzhina</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{kitchen}</div>
                      </div>
                    </div>
                  )}
                  {orientation && (
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <Compass className="w-5 h-5 text-sky-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400">Orientimi</div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{orientation}</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Features Grid */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {property.has_balcony && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 px-3 py-1.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ballkon
                    </span>
                  )}
                  {property.has_parking && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 px-3 py-1.5 rounded-full">
                      <Car className="w-3.5 h-3.5" /> Parking
                    </span>
                  )}
                  {property.has_elevator && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 px-3 py-1.5 rounded-full">
                      <Layers className="w-3.5 h-3.5" /> Ashensor
                    </span>
                  )}
                  {property.has_ac && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 px-3 py-1.5 rounded-full">
                      <Wind className="w-3.5 h-3.5" /> Klimatizim
                    </span>
                  )}
                  {featureLabels.map((feat) => (
                    <span
                      key={feat}
                      className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 px-3 py-1.5 rounded-full"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-base font-black text-slate-900 dark:text-white">Përshkrimi</h2>
                  {fullDetailsLoading && (
                    <span className="text-[11px] font-semibold text-emerald-600 animate-pulse">
                      Duke plotësuar detajet...
                    </span>
                  )}
                </div>
                {fullDetailsLoading && !cleanDescription ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-700 rounded" />
                    <div className="h-3.5 w-5/6 bg-slate-100 dark:bg-slate-700 rounded" />
                    <div className="h-3.5 w-2/3 bg-slate-100 dark:bg-slate-700 rounded" />
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {cleanDescription}
                  </p>
                )}
              </div>

              {/* PronaX AI Market Insights Widget */}
              <AIMarketInsightsCard
                municipality={property.municipality_name || 'prishtine'}
                propertyType={property.property_type || 'banese'}
                listingType={property.listing_type as 'shitje' | 'qira'}
                propertyPrice={property.price}
                areaM2={property.area_m2}
              />

              {/* Property Map */}
              {(() => {
                const muniMeta = getMunicipality(property.municipality_id || property.municipality_name || '');
                const mapLat = Number(property.lat) || muniMeta?.lat || 42.6629;
                const mapLng = Number(property.lng) || muniMeta?.lng || 21.1655;
                const mapItem: MapPropertyItem = {
                  id: property.id,
                  title: property.title,
                  price: Number(property.price) || 0,
                  listing_type: property.listing_type === 'qira' ? 'qira' : 'shitje',
                  property_type: property.property_type || 'Pronë',
                  municipality_name: property.municipality_name || muniMeta?.name || property.municipality_id || '',
                  settlement_name: property.settlement_name || property.settlement_id || '',
                  lat: mapLat,
                  lng: mapLng,
                  area_m2: Number(property.area_m2) || 0,
                  bedrooms: property.bedrooms ?? null,
                  cover_image: images[0] || '/images/cities/prishtine.jpg',
                  status: property.status || 'published',
                };
                return (
                  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xs">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-emerald-500" />
                        <span>Vendndodhja</span>
                      </h2>
                      <a
                        href={`https://www.google.com/maps?q=${mapLat},${mapLng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                      >
                        Hap në Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="h-72 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                      <KosovoInteractiveMap
                        properties={[mapItem]}
                        selectedProperty={mapItem}
                        onSelectProperty={() => {}}
                        targetMunicipalityCoords={{ lat: mapLat, lng: mapLng }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                      {mapItem.settlement_name ? `${mapItem.settlement_name}, ` : ''}{mapItem.municipality_name} • Vendndodhja e përafërt për mbrojtje të privatësisë.
                    </p>
                  </div>
                );
              })()}

              {/* Similar Properties */}
              {relatedProperties.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-emerald-500" /> Prona të Ngjashme
                    </h2>
                    <Link href="/prona" className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1">
                      Të gjitha <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {relatedProperties.map((rel: any) => (
                      <Link href={`/prona/${rel.id}`} key={rel.id} className="group block">
                        <div className="relative h-32 rounded-xl overflow-hidden mb-2">
                          <img src={rel.cover_image} alt={rel.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          <span className={`absolute top-2 left-2 text-[10px] font-black px-2 py-0.5 rounded-full ${rel.listing_type === 'shitje' ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'}`}>
                            {rel.listing_type === 'shitje' ? 'Shitje' : 'Qira'}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 transition-colors">{rel.title}</h4>
                        <p className="text-xs font-black text-emerald-600 mt-0.5">{formatPrice(rel.price, rel.listing_type, rel.currency)}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN — Sticky Contact Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-4">
                {/* Price Card */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                    {isForSale ? 'Çmimi i shitjes' : 'Çmimi i qirasë'}
                  </div>
                  <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                    {formatPrice(property.price, property.listing_type, property.currency)}
                  </div>
                  {property.area_m2 && (
                    <div className="text-xs text-slate-400 mt-0.5">
                      ≈ {Math.round(property.price / property.area_m2).toLocaleString()} €/m²
                    </div>
                  )}
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Aktive • Pa afat skadimi
                  </div>
                </div>

                {/* Seller Card */}
                {(() => {
                  const profileIdentifier = ownerProfile?.id || property.owner_id || property.owner_email || '';
                  const isSellerAgency = ownerProfile?.account_type === 'agency' || property.owner_type === 'agjenci';
                  const sellerDisplayName = isSellerAgency
                    ? (ownerProfile?.agency_name || ownerProfile?.full_name || property.owner_name)
                    : (ownerProfile?.full_name || property.owner_name);
                  const sellerAvatar = ownerProfile?.avatar_url;
                  const profileHref = profileIdentifier ? `/profili/${encodeURIComponent(profileIdentifier)}` : null;

                  return (
                <div className={`rounded-2xl border p-5 shadow-sm ${
                  isSellerAgency
                    ? 'bg-gradient-to-b from-blue-50/60 to-white dark:from-slate-800 dark:to-slate-800 border-blue-200 dark:border-blue-800/60'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}>
                  <div className="flex items-center gap-3 mb-3">
                    {profileHref ? (
                      <Link
                        href={profileHref}
                        className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0B192C] to-emerald-600 flex items-center justify-center text-white font-black text-lg flex-shrink-0 overflow-hidden ring-2 ring-emerald-500/30 hover:ring-emerald-500 transition-all"
                      >
                        {sellerAvatar ? (
                          <img src={sellerAvatar} alt={sellerDisplayName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{sellerDisplayName?.[0]?.toUpperCase() ?? 'P'}</span>
                        )}
                      </Link>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0B192C] to-emerald-600 flex items-center justify-center text-white font-black text-lg flex-shrink-0 overflow-hidden">
                        {sellerAvatar ? (
                          <img src={sellerAvatar} alt={sellerDisplayName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{sellerDisplayName?.[0]?.toUpperCase() ?? 'P'}</span>
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {profileHref ? (
                        <Link
                          href={profileHref}
                          className="font-black text-slate-900 dark:text-white text-sm hover:text-emerald-600 transition-colors block truncate"
                        >
                          {sellerDisplayName}
                        </Link>
                      ) : (
                        <div className="font-black text-slate-900 dark:text-white text-sm truncate">{sellerDisplayName}</div>
                      )}
                      <div className="flex items-center gap-1.5 mt-1">
                        <TrustBadge
                          ownerType={isSellerAgency ? 'agjenci' : 'privat'}
                          isVerified={Boolean(isSellerAgency || ownerProfile?.is_verified)}
                        />
                      </div>
                    </div>
                  </div>

                  {ownerProfile?.bio && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                      {ownerProfile.bio}
                    </p>
                  )}

                  {profileHref && (
                    <Link
                      href={profileHref}
                      className="mb-3 flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-700/70 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-bold transition-colors"
                    >
                      <span>{t('prop.viewProfile')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  <div className="space-y-2.5">
                    {property.owner_phone && (
                      <a
                        href={`tel:${property.owner_phone.replace(/\s/g, '')}`}
                        className="flex items-center justify-center gap-2 w-full py-3 bg-[#0B192C] hover:bg-[#162436] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        {property.owner_phone}
                      </a>
                    )}

                    {(() => {
                      const contactPhone = property.whatsapp || property.owner_phone;
                      const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
                      const waText = `Përshëndetje! Jam i interesuar për pronën "${property.title}" në PronaX.${shareUrl ? ` ${shareUrl}` : ''}`;
                      const waUrl = buildWhatsAppUrl(contactPhone, waText);
                      const viberUrl = buildViberUrl(property.owner_phone || property.whatsapp);
                      if (!waUrl && !viberUrl) return null;
                      return (
                        <div className={`grid gap-2 ${waUrl && viberUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-2 py-2.5 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-xl font-bold text-xs transition-colors"
                            >
                              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.49" />
                              </svg>
                              WhatsApp
                            </a>
                          )}
                          {viberUrl && (
                            <a
                              href={viberUrl}
                              className="flex items-center justify-center gap-2 py-2.5 bg-[#7360F2] hover:bg-[#5E4BD8] text-white rounded-xl font-bold text-xs transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                              Viber
                            </a>
                          )}
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => setShowViewingModal(true)}
                      className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl font-bold text-xs transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                      {t('prop.bookViewing')}
                    </button>

                    <button
                      onClick={() => setShowContactForm(!showContactForm)}
                      className="flex items-center justify-center gap-2 w-full py-3 border-2 border-slate-200 dark:border-slate-600 hover:border-emerald-500 hover:text-emerald-600 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {t('prop.sendMessage')}
                    </button>
                  </div>

                  <BookViewingModal
                    isOpen={showViewingModal}
                    onClose={() => setShowViewingModal(false)}
                    propertyId={property.id}
                    propertyTitle={property.title}
                    recipientEmail={property.owner_email}
                  />

                  {/* Contact Form */}
                  {showContactForm && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                      {messageSent ? (
                        <div className="text-center py-3">
                          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Mesazhi u dërgua!</p>
                          <p className="text-xs text-slate-400">Shitësi do t'ju kontaktojë së shpejti.</p>
                        </div>
                      ) : (
                        <form onSubmit={handleSendMessage} className="space-y-2.5">
                          {messageError && (
                            <p className="text-[11px] text-rose-500 font-medium">{messageError}</p>
                          )}
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={contactSenderName}
                              onChange={e => setContactSenderName(e.target.value)}
                              placeholder="Emri juaj"
                              className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-700 dark:text-white"
                            />
                            <input
                              type="email"
                              value={contactSenderEmail}
                              onChange={e => setContactSenderEmail(e.target.value)}
                              placeholder="Email juaj"
                              className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-700 dark:text-white"
                            />
                          </div>
                          <input
                            type="tel"
                            value={contactSenderPhone}
                            onChange={e => setContactSenderPhone(e.target.value)}
                            placeholder="Nr. Telefoni (opsional)"
                            className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-700 dark:text-white"
                          />
                          <textarea
                            value={contactMessage}
                            onChange={e => setContactMessage(e.target.value)}
                            placeholder="Jam i interesuar për këtë pronë..."
                            rows={3}
                            required
                            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-700 dark:text-white placeholder-slate-400"
                          />
                          <button 
                            type="submit" 
                            disabled={sendingMessage}
                            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {sendingMessage ? (
                              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Mail className="w-3.5 h-3.5" /> Dërgo Mesazhin
                              </>
                            )}
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
                  );
                })()}

                {/* Listing Info */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 text-xs space-y-2">
                  <div className="flex justify-between text-slate-500">
                    <span>ID Pronës:</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{property.id}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Tipi:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{property.property_type}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Publikuar:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{formatDate(property.published_at)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Skadon:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">{formatDate(property.expires_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500 text-sm">Duke ngarkuar pronën...</p>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <PropertyDetailContent />
    </Suspense>
  );
}
