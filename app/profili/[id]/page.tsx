'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useFavorites } from '@/lib/favorites/useFavorites';
import {
  MapPin, Phone, Mail, Globe, Building2, User, ShieldCheck,
  Heart, ArrowLeft, Calendar, CheckCircle2, Sparkles
} from 'lucide-react';

function PublicProfileContent() {
  const params = useParams();
  const profileId = params?.id as string;
  const { isFavorite, toggleFavorite } = useFavorites();

  const [profile, setProfile] = useState<any | null>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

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

  const isAgency = profile?.account_type === 'agency';
  const displayName = isAgency ? (profile?.agency_name || profile?.full_name) : profile?.full_name;
  const cleanPhone = (profile?.phone || '').replace(/\s+/g, '');
  const cleanWa = (profile?.whatsapp || profile?.phone || '').replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/prona"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0B192C] mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kthehu te pronat</span>
        </Link>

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
            {/* AGENCY PROFILE HEADER (Premium Agency Layout)                  */}
            {/* ============================================================== */}
            {isAgency ? (
              <div className="bg-white rounded-3xl border border-blue-200/80 shadow-sm overflow-hidden">
                {/* Agency Cover Banner */}
                <div className="relative h-44 sm:h-56 bg-gradient-to-r from-[#0B192C] via-[#13294B] to-[#059669]">
                  {profile.cover_url && (
                    <img
                      src={profile.cover_url}
                      alt={displayName}
                      className="w-full h-full object-cover opacity-85"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/80 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-blue-600/90 backdrop-blur text-white text-xs font-bold flex items-center gap-1.5 shadow">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Agjenci Imobiliare</span>
                    </span>
                    {profile.is_verified && (
                      <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>E Verifikuar</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Agency Details */}
                <div className="px-6 sm:px-8 pb-8">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-12 relative z-10 mb-6">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-200 shrink-0">
                      <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#0B192C] to-blue-700 text-white font-black text-3xl flex items-center justify-center overflow-hidden">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{(displayName || 'A')[0].toUpperCase()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 pt-2 sm:pt-0">
                      <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight flex items-center gap-2">
                        <span>{displayName}</span>
                        {profile.is_verified && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                      </h1>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1.5">
                        {profile.full_name && profile.agency_name && (
                          <span className="font-semibold">Përfaqësues: {profile.full_name}</span>
                        )}
                        {profile.municipality && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                            {profile.address ? `${profile.address}, ${profile.municipality}` : profile.municipality}
                          </span>
                        )}
                        {profile.arbk_license && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            ARBK: {profile.arbk_license}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Agency KPI Pill */}
                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 self-start sm:self-end">
                      <div className="text-center px-2">
                        <div className="text-xl font-black text-[#0B192C]">{properties.length}</div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">Shpallje Aktive</div>
                      </div>
                    </div>
                  </div>

                  {/* Bio & Contact Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
                    <div className="lg:col-span-2 space-y-2">
                      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rreth Agjencisë</h2>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {profile.bio || 'Agjenci profesionale e patundshmërive në Kosovë.'}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      {cleanPhone && (
                        <a
                          href={`tel:${cleanPhone}`}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{profile.phone}</span>
                        </a>
                      )}
                      {cleanWa && (
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {profile.email && (
                        <a
                          href={`mailto:${profile.email}`}
                          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{profile.email}</span>
                        </a>
                      )}
                      {profile.website && (
                        <a
                          href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Vizito Website</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ============================================================== */
              /* NORMAL USER PROFILE CARD (Clean Personal Layout)               */
              /* ============================================================== */
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0B192C] to-emerald-600 text-white font-black text-3xl flex items-center justify-center overflow-hidden border-4 border-emerald-100 shadow-md shrink-0">
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                    ) : (
                      <span>{(displayName || 'P')[0].toUpperCase()}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-black text-[#0B192C] tracking-tight">{displayName}</h1>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span>Shitës Privat</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {profile.municipality && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          {profile.municipality}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Anëtar që nga {new Date(profile.created_at).toLocaleDateString('sq-AL', { month: 'long', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-emerald-700">
                        <Sparkles className="w-3.5 h-3.5" />
                        {properties.length} prona aktive
                      </span>
                    </div>

                    {profile.bio && (
                      <p className="text-sm text-slate-600 leading-relaxed pt-1 whitespace-pre-line">
                        {profile.bio}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 min-w-[200px]">
                    {cleanPhone && (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{profile.phone}</span>
                      </a>
                    )}
                    {cleanWa && (
                      <a
                        href={`https://wa.me/${cleanWa}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {profile.email && (
                      <a
                        href={`mailto:${profile.email}`}
                        className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate">{profile.email}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* PUBLISHED PROPERTIES GRID                                      */}
            {/* ============================================================== */}
            <div>
              <h2 className="text-xl font-black text-[#0B192C] mb-4">
                Pronat e Publikuara ({properties.length})
              </h2>

              {properties.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center text-xs text-slate-500">
                  Ky përdorues nuk ka ende prona aktive të publikuara.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((p) => (
                    <Link
                      key={p.id}
                      href={`/prona/${p.id}`}
                      className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                    >
                      <div className="relative aspect-video bg-slate-100 overflow-hidden">
                        <img
                          src={p.cover_image || (p.images && p.images[0]) || '/images/cities/prishtine.jpg'}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg shadow">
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
                        <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur text-white font-black text-base px-3 py-1 rounded-xl">
                          {Number(p.price).toLocaleString()} €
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
