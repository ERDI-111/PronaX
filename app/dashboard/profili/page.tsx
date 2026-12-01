'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { KOSOVO_MUNICIPALITIES } from '@/lib/locations/kosovo-data';
import {
  User, Building2, Camera, Save, CheckCircle2, AlertCircle,
  ExternalLink, Phone, MapPin, Globe, FileText, ShieldCheck, Trash2
} from 'lucide-react';

async function compressImageFile(file: File, maxWidth: number, maxHeight: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Imazhi nuk mund të lexohet.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gabim gjatë leximit të skedarit.'));
    reader.readAsDataURL(file);
  });
}

export default function EditProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [profileId, setProfileId] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [municipality, setMunicipality] = useState('Prishtinë');
  const [address, setAddress] = useState('');
  const [accountType, setAccountType] = useState<'user' | 'agency'>('user');
  const [agencyName, setAgencyName] = useState('');
  const [arbkLicense, setArbkLicense] = useState('');
  const [website, setWebsite] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    fetch('/api/profile', { cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauthorized(true);
          return;
        }
        const data = await res.json();
        if (data?.profile) {
          const p = data.profile;
          setProfileId(p.id || p.email);
          setEmail(p.email || '');
          setFullName(p.full_name || '');
          setAvatarUrl(p.avatar_url || null);
          setCoverUrl(p.cover_url || null);
          setBio(p.bio || '');
          setPhone(p.phone || '');
          setWhatsapp(p.whatsapp || p.phone || '');
          setMunicipality(p.municipality || 'Prishtinë');
          setAddress(p.address || '');
          setAccountType(p.account_type === 'agency' ? 'agency' : 'user');
          setAgencyName(p.agency_name || '');
          setArbkLicense(p.arbk_license || '');
          setWebsite(p.website || '');
          setIsVerified(Boolean(p.is_verified));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 450, 450);
      setAvatarUrl(compressed);
    } catch {
      setStatusMsg({ ok: false, text: 'Nuk u ngarkua fotoja e profilit.' });
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1200, 420);
      setCoverUrl(compressed);
    } catch {
      setStatusMsg({ ok: false, text: 'Nuk u ngarkua fotoja e kopertinës.' });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          avatar_url: avatarUrl,
          cover_url: accountType === 'agency' ? coverUrl : null,
          bio,
          phone,
          whatsapp,
          municipality,
          address,
          account_type: accountType,
          agency_name: agencyName,
          arbk_license: arbkLicense,
          website,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.profile?.id) setProfileId(data.profile.id);
        setStatusMsg({ ok: true, text: 'Profili u ruajt me sukses!' });
      } else {
        setStatusMsg({ ok: false, text: data.error || 'Dështoi ruajtja e profilit.' });
      }
    } catch {
      setStatusMsg({ ok: false, text: 'Gabim rrjeti gjatë ruajtjes.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs text-slate-500">Duke ngarkuar profilin...</span>
          </div>
        ) : unauthorized ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
            <User className="w-12 h-12 text-slate-300 mx-auto" />
            <h1 className="text-xl font-black text-[#0B192C]">Kyçuni për të edituar profilin</h1>
            <p className="text-xs text-slate-500">Duhet të jeni i kyçur për të personalizuar profilin tuaj publik.</p>
            <Link
              href="/kycu?redirectTo=/dashboard/profili"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Kyçu Tani
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                  <span>Paneli i Përdoruesit</span>
                  <span>/</span>
                  <span>Profili Im</span>
                </div>
                <h1 className="text-3xl font-black text-[#0B192C] tracking-tight">
                  Personalizo Profilin Publik
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Vizitorët që shikojnë pronat tuaja mund ta hapin profilin tuaj dhe të shohin foton, bion dhe të gjitha pronat tuaja.
                </p>
              </div>

              {(profileId || email) && (
                <Link
                  href={`/profili/${encodeURIComponent(profileId || email)}`}
                  className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-sm"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Shiko Profilin Publik</span>
                </Link>
              )}
            </div>

            {statusMsg && (
              <div
                className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
                  statusMsg.ok
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {statusMsg.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Account Type Selector */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                Lloji i Profilit
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType('user')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${
                    accountType === 'user'
                      ? 'border-emerald-500 bg-emerald-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900">Shitës Privat / Përdorues</div>
                    <div className="text-xs text-slate-500 mt-0.5">Profil personal me foto, bio, kontakt dhe pronat e publikuara.</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType('agency')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${
                    accountType === 'agency'
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <span>Agjenci Imobiliare</span>
                      {isVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Dizajn profesional me kopertinë, logo, ARBK, zyrë dhe portofolio.</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Avatar & Agency Cover */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
              {accountType === 'agency' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Fotoja e Kopertinës së Agjencisë (Banner)
                  </label>
                  <div className="relative h-36 rounded-2xl bg-gradient-to-r from-[#0B192C] to-[#1E3E62] overflow-hidden border border-slate-200 flex items-center justify-center">
                    {coverUrl ? (
                      <img src={coverUrl} alt="Kopertina" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-slate-300">Ngarko foto kopertine (opsionale)</span>
                    )}
                    <div className="absolute bottom-3 right-3 flex gap-2">
                      <label className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow">
                        <Camera className="w-3.5 h-3.5" />
                        <span>Ndrysho Kopertinën</span>
                        <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                      </label>
                      {coverUrl && (
                        <button
                          type="button"
                          onClick={() => setCoverUrl(null)}
                          className="p-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-500 shadow"
                          title="Hiq kopertinën"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#0B192C] to-emerald-600 text-white font-black text-2xl flex items-center justify-center overflow-hidden border-4 border-white shadow-md shrink-0">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{(fullName || email || 'P')[0].toUpperCase()}</span>
                  )}
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <div className="font-bold text-sm text-slate-900">
                    {accountType === 'agency' ? 'Logoja e Agjencisë / Fotoja' : 'Fotoja e Profilit'}
                  </div>
                  <p className="text-xs text-slate-500">
                    JPG, PNG ose WEBP. Shfaqet në çdo pronë tuajën dhe në profilin publik.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Ngarko Foto</span>
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl(null)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        Hiq foton
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Emri dhe Mbiemri *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="p.sh. Erdi Selmanaj"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Adresa
                  </label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Numri i Telefonit</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+383 44 123 456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    WhatsApp (opsionale)
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+383 44 123 456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Komuna / Qyteti</span>
                  </label>
                  <select
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {KOSOVO_MUNICIPALITIES.map((m) => (
                      <option key={m.id} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Adresa (opsionale)
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Lagjja / Rruga"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {accountType === 'agency' && (
                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-blue-800 mb-1.5">
                      Emri i Agjencisë
                    </label>
                    <input
                      type="text"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="p.sh. Prishtina Real Estate"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-800 mb-1.5">
                      Numri ARBK / Licenca
                    </label>
                    <input
                      type="text"
                      value={arbkLicense}
                      onChange={(e) => setArbkLicense(e.target.value)}
                      placeholder="p.sh. 810012345"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-800 mb-1.5 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Website (opsionale)</span>
                    </label>
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://agjencia.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Bio / Përshkrimi</span>
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    accountType === 'agency'
                      ? 'Përshkruani shërbimet e agjencisë, eksperiencën dhe zonat ku operoni...'
                      : 'Shkruani pak fjalë rreth vetes ose pronave që ofroni...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-emerald-700/20 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Duke ruajtur...' : 'Ruaj Profilin'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
