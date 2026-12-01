'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useFavorites } from '@/lib/favorites/useFavorites';
import {
  MapPin, Phone, Mail, Globe, Building2, User, ShieldCheck,
  Heart, ArrowLeft, Calendar, CheckCircle2, Sparkles, Share2, Check,
  Home, Key, Layers
} from 'lucide-react';

function PublicProfileContent() {
  const params = useParams();
  const profileId = params?.id as string;
  const { isFavorite, toggleFavorite } = useFavorites();

  const [profile, setProfile] = useState<any | null>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'shitje' | 'qira'>('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!profileId) return;
    fetch(`/api/profiles/${encodeURIComponent(profileId)}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        if (data?.profile) {
          setProfile(data.profile);
          setProperties(Array.isArray(data.properties) ? data.properties : []);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [profileId]);

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const isAgency = profile?.account_type === 'agency';
  const displayName = isAgency ? (profile?.agency_name || profile?.full_name) : profile?.full_name;
  const cleanPhone = (profile?.phone || '').replace(/\s+/g, '');
  const cleanWa = (profile?.whatsapp || profile?.phone || '').replace(/[^0-9]/g, '');

  const saleCount = properties.filter((p) => p.listing_type === 'shitje').length;
  const rentCount = properties.filter((p) => p.listing_type === 'qira').length;
  const filteredProperties = properties.filter((p) => {
    if (filterType === 'all') return true;
    return p.listing_type === filterType;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/prona"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0B192C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kthehu te pronat</span>
          </Link>

          {profile && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-bold text-slate-700 shadow-xs transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? 'Linku u kopjua!' : 'Ndaj Profilin'}</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs text-slate-500">Duke ngarkuar profilin...</span>
          </div>
        ) : notFound || !profile ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-3">
            <User className="w-12 h-12 text-slate-300 mx-auto" />
            <h1 className="text-xl font-black text-[#0B192C]">Profili nuk u gjet</h1>
            <p className="text-xs text-slate-500">Ky përdorues ose agjenci nuk ekziston ose nuk ka ende profil publik.</p>
            <Link
              href="/prona"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold mt-2"
            >
              Shfleto Pronat
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* ============================================================== */}
            {/* AGENCY PROFILE HEADER (Premium Agency Showcase)                */}
            {/* ============================================================== */}
            {isAgency ? (
              <div className="bg-white rounded-3xl border border-blue-200/80 shadow-md overflow-hidden">
                {/* Agency Cover Banner */}
                <div className="relative h-48 sm:h-64 bg-gradient-to-br from-[#0B192C] via-[#13294B] to-[#059669]">
                  {profile.cover_url ? (
                    <img
                      src={profile.cover_url}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 20% 50%, #10b981 0%, transparent 50%), radial-gradient(circle at 80% 30%, #3b82f6 0%, transparent 45%)',
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/30 to-transparent" />

                  <div className="absolute top-4 right-4 flex flex-wrap items-center gap-2">
                    <span className="px-3.5 py-1.5 rounded-full bg-blue-600/90 backdrop-blur text-white text-xs font-bold flex items-center gap-1.5 shadow-md">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Agjenci Imobiliare</span>
                    </span>
                    {profile.is_verified && (
                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-md">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>E Verifikuar</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Agency Details */}
                <div className="px-6 sm:px-8 pb-8">
                  <div className="flex flex-col lg:flex-row lg:items-end gap-5 -mt-14 relative z-10 mb-6">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-200 shrink-0">
                      <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#0B192C] to-blue-700 text-white font-black text-4xl flex items-center justify-center overflow-hidden">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{(displayName || 'A')[0].toUpperCase()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 pt-2 lg:pt-0">
                      <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight flex items-center gap-2">
                        <span>{displayName}</span>
                        {profile.is_verified && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                      </h1>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-2">
                        {profile.full_name && profile.agency_name && (
                          <span className="font-semibold text-slate-700">Përfaqësues: {profile.full_name}</span>
                        )}
                        {profile.municipality && (
                          <span className="flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                            {profile.address ? `${profile.address}, ${profile.municipality}` : profile.municipality}
                          </span>
                        )}
                        {profile.arbk_license && (
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                            ARBK: {profile.arbk_license}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Agency Stats Strip */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 self-start lg:self-end">
                      <div className="text-center px-3 py-1">
                        <div className="text-lg font-black text-[#0B192C]">{properties.length}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Gjithsej</div>
                      </div>
                      <div className="text-center px-3 py-1 border-x border-slate-200">
                        <div className="text-lg font-black text-emerald-600">{saleCount}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Shitje</div>
                      </div>
                      <div className="text-center px-3 py-1">
                        <div className="text-lg font-black text-violet-600">{rentCount}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Qira</div>
                      </div>
                    </div>
                  </div>

                  {/* Bio & Contact Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5 border-t border-slate-100">
                    <div className="lg:col-span-2 bg-slate-50/70 rounded-2xl p-5 border border-slate-100 space-y-2">
                      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rreth Agjencisë</h2>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {profile.bio || 'Agjenci profesionale e patundshmërive në Kosovë.'}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5 justify-center">
                      {cleanPhone && (
                        <a
                          href={`tel:${cleanPhone}`}
                          className="w-full py-3 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{profile.phone}</span>
                        </a>
                      )}
                      {cleanWa && (
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <span>Kontakto në WhatsApp</span>
                        </a>
                      )}
                      {profile.email && (
                        <a
                          href={`mailto:${profile.email}`}
                          className="w-full py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Mail className="w-4 h-4 text-emerald-600" />
                          <span className="truncate">{profile.email}</span>
                        </a>
                      )}
                      {profile.website && (
                        <a
                          href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 px-4 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Globe className="w-4 h-4" />
                          <span>Vizito Website</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ============================================================== */
              /* NORMAL USER PROFILE CARD (Modern Personal Layout)              */
              /* ============================================================== */
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-[#0B192C] via-[#122643] to-emerald-700 relative">
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur border border-white/20 text-white text-xs font-bold flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Shitës Privat</span>
                    </span>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-8">
                  <div className="flex flex-col md:flex-row md:items-end gap-5 -mt-12 relative z-10 mb-6">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white p-1.5 shadow-xl border border-emerald-100 shrink-0">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#0B192C] to-emerald-600 text-white font-black text-3xl flex items-center justify-center overflow-hidden">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{(displayName || 'P')[0].toUpperCase()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 pt-2 md:pt-0">
                      <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight">
                        {displayName}
                      </h1>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                        {profile.municipality && (
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                            {profile.municipality}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Anëtar që nga {new Date(profile.created_at).toLocaleDateString('sq-AL', { month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 self-start md:self-end">
                      <div className="text-center px-3 py-1">
                        <div className="text-lg font-black text-[#0B192C]">{properties.length}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Prona</div>
                      </div>
                      <div className="text-center px-3 py-1 border-x border-slate-200">
                        <div className="text-lg font-black text-emerald-600">{saleCount}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Shitje</div>
                      </div>
                      <div className="text-center px-3 py-1">
                        <div className="text-lg font-black text-violet-600">{rentCount}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Qira</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5 border-t border-slate-100">
                    <div className="lg:col-span-2 bg-slate-50/70 rounded-2xl p-5 border border-slate-100 space-y-1.5">
                      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rreth Meje</h2>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {profile.bio || 'Përdorues aktiv në PronaX Kosovë.'}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5 justify-center">
                      {cleanPhone && (
                        <a
                          href={`tel:${cleanPhone}`}
                          className="py-3 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{profile.phone}</span>
                        </a>
                      )}
                      {cleanWa && (
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {profile.email && (
                        <a
                          href={`mailto:${profile.email}`}
                          className="py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Mail className="w-4 h-4 text-emerald-600" />
                          <span className="truncate">{profile.email}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* PUBLISHED PROPERTIES GRID WITH FILTER TABS                     */}
            {/* ============================================================== */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h2 className="text-xl font-black text-[#0B192C] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-600" />
                  <span>Pronat e Publikuara ({filteredProperties.length})</span>
                </h2>

                {properties.length > 0 && (
                  <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1 self-start sm:self-auto">
                    {[
                      { id: 'all', label: `Të Gjitha (${properties.length})`, icon: Sparkles },
                      { id: 'shitje', label: `Shitje (${saleCount})`, icon: Home },
                      { id: 'qira', label: `Qira (${rentCount})`, icon: Key },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilterType(tab.id as any)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                            filterType === tab.id
                              ? 'bg-[#0B192C] text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {filteredProperties.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center text-xs text-slate-500">
                  Nuk ka prona aktive në këtë kategori.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProperties.map((p) => (
                    <Link
                      key={p.id}
                      href={`/prona/${p.id}`}
                      className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                    >
                      <div className="relative aspect-video bg-slate-100 overflow-hidden">
                        <img
                          src={p.cover_image || (p.images && p.images[0]) || '/images/cities/prishtine.jpg'}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span
                          className={`absolute top-3 left-3 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg shadow ${
                            p.listing_type === 'shitje' ? 'bg-emerald-600' : 'bg-violet-600'
                          }`}
                        >
                          {p.listing_type === 'shitje' ? 'Në Shitje' : 'Me Qira'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(p.id, e)}
                          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-colors ${
                            isFavorite(p.id) ? 'bg-rose-500 text-white' : 'bg-slate-900/40 text-white hover:bg-slate-900/70'
                          }`}
                          title="Ruaj te favoritet"
                        >
                          <Heart className={`w-4 h-4 ${isFavorite(p.id) ? 'fill-current' : ''}`} />
                        </button>
                        <div className="absolute bottom-3 right-3 bg-slate-900/85 backdrop-blur text-white font-black text-base px-3 py-1 rounded-xl">
                          {Number(p.price).toLocaleString()} €
                          {p.listing_type === 'qira' && <span className="text-[11px] font-normal text-slate-300">/muaj</span>}
                        </div>
                      </div>

                      <div className="p-5 space-y-2 flex-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{p.settlement_id ? `${p.settlement_id}, ` : ''}{p.municipality_id}</span>
                        </div>
                        <h3 className="font-bold text-sm text-[#0B192C] line-clamp-2 leading-snug group-hover:text-emerald-600 transition-colors">
                          {p.title}
                        </h3>
                        <div className="flex items-center gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600 font-semibold">
                          <span>{p.area_m2} m²</span>
                          <span>•</span>
                          <span>{p.property_type}</span>
                          {p.bedrooms > 0 && (
                            <>
                              <span>•</span>
                              <span>{p.bedrooms} Dhomë</span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PublicProfileContent />
    </Suspense>
  );
}
