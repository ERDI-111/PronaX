'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  KOSOVO_MUNICIPALITIES, 
  PROPERTY_CATEGORIES, 
  getMunicipality 
} from '@/lib/locations/kosovo-data';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { AIListingAssistantModal } from '@/components/ai';
import PropertyVideoSection from '@/components/PropertyVideoSection';
import VirtualTour360Viewer from '@/components/media/VirtualTour360Viewer';
import { decodePanoramaScene, encodePanoramaUrl, splitPropertyImages } from '@/lib/media/panorama';
import { isReelVideoUrl, stripVideoHash, withReelHash } from '@/lib/media/video';
import { EXTRA_FEATURE_OPTIONS, encodeExtraSpecs, extractExtraSpecs } from '@/lib/media/specs';

const LocationPickerMap = dynamic(
  () => import('@/components/map/LocationPickerMap'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 rounded-2xl border border-slate-200 bg-slate-100 flex items-center justify-center text-xs text-slate-500 font-semibold">
        Duke ngarkuar Google Maps...
      </div>
    ),
  }
);
import { 
  Building2, 
  Home, 
  MapPin, 
  Euro, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Camera, 
  Upload, 
  Trash2, 
  Star, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  ShieldCheck, 
  Eye, 
  Layers,
  Sparkles,
  AlertCircle,
  Check,
  Video,
  FileVideo,
  Film,
  Compass,
  X
} from 'lucide-react';
export default function PropertyPublishingWizard() {
  const router = useRouter();

  // Wizard Step (1 to 8)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null);
  const [videoLocalPreview, setVideoLocalPreview] = useState('');
  const [videoOrientation, setVideoOrientation] = useState<'landscape' | 'reel'>('landscape');
  const [panoramaScenes, setPanoramaScenes] = useState<Array<{ cleanUrl: string; label: string }>>([]);
  const [extraFeatures, setExtraFeatures] = useState<string[]>([]);
  const [editPropertyId, setEditPropertyId] = useState<string | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const settlementListId = useId();

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<{ email: string; name?: string; role?: string } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            authenticated?: boolean;
            user?: { email: string; fullName?: string; name?: string; role?: string } | null;
          };
          if (active && data.authenticated && data.user?.email) {
            setCurrentUser({ email: data.user.email, name: data.user.fullName || data.user.name, role: data.user.role });
            setFormData((prev) => ({
              ...prev,
              seller_email: data.user!.email,
              seller_name: data.user!.fullName || data.user!.name || prev.seller_name,
            }));
          }
        }
      } catch (e) {
        console.error('Auth verification check failed:', e);
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Purpose
    listing_type: 'shitje', // 'shitje' | 'qira'

    // Step 2: Category
    property_type: 'Banesë',

    // Step 3: Basic Info
    title: '',
    description: '',
    price: '',
    currency: 'EUR',
    municipality_id: 'Prishtinë',
    settlement_id: '',
    address: '',
    area_m2: '',
    lat: 42.6629,
    lng: 21.1655,

    // Step 4: Conditional Details
    bedrooms: '2',
    bathrooms: '1',
    living_rooms: '1',
    floor: '3',
    total_floors: '7',
    year_built: '2022',
    furnished: 'po', // 'po' | 'jo' | 'gjysme'
    heating_type: 'Termokos',
    kitchen_type: 'E hapur me sallon',
    orientation: '',
    balcony: true,
    parking: true,
    elevator: true,
    air_conditioning: true,
    // Land specific
    land_category: 'Ndërtimore',
    construction_permission: true,
    road_access: true,
    utilities_available: true,
    // Commercial specific
    commercial_rooms: '3',
    commercial_usage: 'Zyre / Administratë',

    // Step 5: Images & Media (starts empty, user uploads real photos from device)
    images: [] as string[],
    cover_image_index: 0,
    video_url: '',
    video_file_name: '',
    video_file_url: '',

    // Step 6: Seller Info
    seller_name: 'Erdis Berisha',
    seller_phone: '+383 44 200 300',
    seller_email: 'pronaxestate@outlook.com',
    seller_type: 'private', // 'private' | 'agency'
    agency_name: '',
    whatsapp_available: true,
    hide_phone_publicly: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const panoramaInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const selectedMunicipality = getMunicipality(formData.municipality_id) || KOSOVO_MUNICIPALITIES[0];

  const toggleExtraFeature = (key: string) => {
    setExtraFeatures((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    if (!editId) return;

    let active = true;
    setEditPropertyId(editId);
    setLoadingEdit(true);

    (async () => {
      try {
        const res = await fetch(`/api/properties/${encodeURIComponent(editId)}`, { cache: 'no-store' });
        const data = await res.json();
        const p = data?.property;
        if (!active || !res.ok || !p) return;

        const { cleanDescription, featureKeys, kitchen, orientation } = extractExtraSpecs(p.description);
        const { galleryImages, panoramas } = splitPropertyImages(p.images, p.cover_image);
        const coverIdx = p.cover_image ? Math.max(0, galleryImages.indexOf(p.cover_image)) : 0;

        setFormData((prev) => ({
          ...prev,
          listing_type: p.listing_type === 'qira' ? 'qira' : 'shitje',
          property_type: p.property_type || prev.property_type,
          title: p.title || '',
          description: cleanDescription,
          price: p.price != null ? String(p.price) : '',
          currency: p.currency || 'EUR',
          municipality_id: p.municipality_id || p.municipality_name || 'Prishtinë',
          settlement_id: p.settlement_id || p.settlement_name || '',
          address: p.address || '',
          area_m2: p.area_m2 != null ? String(p.area_m2) : '',
          lat: Number(p.lat) || prev.lat,
          lng: Number(p.lng) || prev.lng,
          bedrooms: p.bedrooms != null ? String(p.bedrooms) : prev.bedrooms,
          bathrooms: p.bathrooms != null ? String(p.bathrooms) : prev.bathrooms,
          living_rooms: p.living_rooms != null ? String(p.living_rooms) : prev.living_rooms,
          floor: p.floor != null ? String(p.floor) : '',
          total_floors: p.total_floors != null ? String(p.total_floors) : '',
          year_built: p.year_built != null ? String(p.year_built) : '',
          furnished: p.furnished || 'po',
          heating_type: p.heating_type || 'Termokos (Ngrohje Qendrore)',
          kitchen_type: kitchen || prev.kitchen_type,
          orientation: orientation || '',
          balcony: Boolean(p.has_balcony),
          parking: Boolean(p.has_parking),
          elevator: Boolean(p.has_elevator),
          air_conditioning: Boolean(p.has_ac),
          images: galleryImages,
          cover_image_index: coverIdx,
          video_url: p.video_url ? stripVideoHash(p.video_url) : '',
          video_file_url: p.video_file_url ? stripVideoHash(p.video_file_url) : '',
          video_file_name: p.video_file_url ? 'Video e ngarkuar' : '',
          seller_name: p.owner_name || prev.seller_name,
          seller_phone: p.owner_phone || prev.seller_phone,
          seller_email: p.owner_email || prev.seller_email,
          seller_type: p.owner_type === 'agjenci' ? 'agency' : 'private',
        }));

        setExtraFeatures(featureKeys);
        setPanoramaScenes(panoramas.map((s) => ({ cleanUrl: s.url, label: s.label })));
        if (isReelVideoUrl(p.video_file_url) || isReelVideoUrl(p.video_url)) {
          setVideoOrientation('reel');
        }
      } catch (e) {
        console.error('Failed to load property for edit:', e);
      } finally {
        if (active) setLoadingEdit(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleMunicipalityChange = (municipalityName: string) => {
    const prevPresets = new Set(selectedMunicipality.settlements.map((s) => s.name.toLowerCase()));
    const nextMun = getMunicipality(municipalityName);
    setFormData((prev) => ({
      ...prev,
      municipality_id: municipalityName,
      settlement_id: prevPresets.has(prev.settlement_id.trim().toLowerCase()) ? '' : prev.settlement_id,
      lat: nextMun?.lat ?? prev.lat,
      lng: nextMun?.lng ?? prev.lng,
    }));
  };

  // Open native device File Explorer / Gallery for photos
  const handleTriggerPhotoSelect = () => {
    fileInputRef.current?.click();
  };

  const compressImageToDataUrl = (file: File, maxWidth = 1600): Promise<string> => {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new window.Image();
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve('');
      };
      img.onload = () => {
        try {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            return resolve('');
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          URL.revokeObjectURL(objectUrl);
          resolve(compressed);
        } catch {
          URL.revokeObjectURL(objectUrl);
          resolve('');
        }
      };
      img.src = objectUrl;
    });
  };

  const readValidatedImages = async (
    files: FileList,
    maxAllowed: number,
    existingCount: number,
    maxWidth = 1600,
    maxSizeMb = 25
  ): Promise<string[]> => {
    if (existingCount + files.length > maxAllowed) {
      alert(`Keni arritur numrin maksimal prej ${maxAllowed} fotografive.`);
      return [];
    }

    const readers: Promise<string>[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > maxSizeMb * 1024 * 1024) {
        alert(`Skedari "${file.name}" është më i madh se ${maxSizeMb} MB. Ju lutem zgjidhni foto nën ${maxSizeMb} MB.`);
        continue;
      }
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
        alert(`Formati i skedarit "${file.name}" nuk lejohet. Lejohen vetëm JPG, PNG, WEBP.`);
        continue;
      }
      readers.push(compressImageToDataUrl(file, maxWidth));
    }

    const results = await Promise.all(readers);
    return results.filter(Boolean);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const loadedDataUrls = await readValidatedImages(files, 30, formData.images.length, 1600, 25);
    if (loadedDataUrls.length > 0) {
      updateField('images', [...formData.images, ...loadedDataUrls]);
    }

    if (e.target) e.target.value = '';
  };

  const handlePanoramaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const loadedDataUrls = await readValidatedImages(files, 6, panoramaScenes.length, 3072, 250);
    if (loadedDataUrls.length > 0) {
      setPanoramaScenes((prev) => [
        ...prev,
        ...loadedDataUrls.map((cleanUrl, idx) => ({
          cleanUrl,
          label: `Pamja 360° #${prev.length + idx + 1}`,
        })),
      ]);
    }

    if (e.target) e.target.value = '';
  };

  const handlePanoramaLabelChange = (index: number, label: string) => {
    setPanoramaScenes((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, label } : item))
    );
  };

  const handleRemovePanorama = (index: number) => {
    setPanoramaScenes((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Open native device File Explorer / Gallery for video
  const handleTriggerVideoSelect = () => {
    videoInputRef.current?.click();
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      setVideoUploadError('Video është më e madhe se 50 MB. Ju lutem ngarkoni një video më të vogël ose përdorni lidhje YouTube/Vimeo.');
      return;
    }

    if (videoLocalPreview) {
      URL.revokeObjectURL(videoLocalPreview);
    }
    const localUrl = URL.createObjectURL(file);
    setVideoLocalPreview(localUrl);
    setVideoUploadError(null);
    setUploadingVideo(true);

    try {
      const prepRes = await fetch('/api/properties/upload-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || 'video/mp4',
          size: file.size,
        }),
      });
      const prep = await prepRes.json();
      if (!prepRes.ok || !prep.success) {
        throw new Error(prep.error || 'Dështoi përgatitja e ngarkimit të videos.');
      }

      if (prep.mode === 'supabase_signed_upload' && prep.publicUrl && prep.token && prep.path) {
        const { createClient } = await import('@supabase/supabase-js');
        const sb = createClient(prep.supabaseUrl, prep.anonKey);
        const { error: uploadErr } = await sb.storage
          .from(prep.bucket)
          .uploadToSignedUrl(prep.path, prep.token, file, {
            contentType: file.type || 'video/mp4',
          });
        if (uploadErr) {
          throw new Error(uploadErr.message || 'Ngarkimi në Supabase Storage dështoi.');
        }
        updateField('video_file_name', file.name);
        updateField('video_file_url', prep.publicUrl);
      } else if (prep.mode === 'local_upload') {
        const fd = new FormData();
        fd.append('file', file);
        const upRes = await fetch('/api/properties/upload-video', { method: 'POST', body: fd });
        const upData = await upRes.json();
        if (!upRes.ok || !upData.publicUrl) {
          throw new Error(upData.error || 'Dështoi ngarkimi lokal i videos.');
        }
        updateField('video_file_name', file.name);
        updateField('video_file_url', upData.publicUrl);
      } else if (prep.mode === 'inline_small_video' && file.size <= (prep.maxInlineBytes || 2.5 * 1024 * 1024)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () =>
            typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Dështoi leximi i videos.'));
          reader.onerror = () => reject(new Error('Dështoi leximi i videos.'));
          reader.readAsDataURL(file);
        });
        updateField('video_file_name', file.name);
        updateField('video_file_url', dataUrl);
      } else {
        throw new Error('Për video mbi 2.5 MB pa storage aktiv, ju lutem përdorni link të YouTube/Vimeo.');
      }
    } catch (err: unknown) {
      URL.revokeObjectURL(localUrl);
      setVideoLocalPreview('');
      updateField('video_file_name', '');
      updateField('video_file_url', '');
      setVideoUploadError(err instanceof Error ? err.message : 'Ngarkimi i videos dështoi.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleRemoveVideo = () => {
    if (videoLocalPreview) {
      URL.revokeObjectURL(videoLocalPreview);
    }
    setVideoLocalPreview('');
    setVideoUploadError(null);
    updateField('video_file_name', '');
    updateField('video_file_url', '');
  };

  const handleRemoveImage = (index: number) => {
    const updated = formData.images.filter((_, i) => i !== index);
    updateField('images', updated);
    if (formData.cover_image_index >= updated.length) {
      updateField('cover_image_index', 0);
    }
  };

  const validateStep = (step: number): boolean => {
    setError(null);
    if (step === 3) {
      if (!formData.title.trim()) {
        setError('Ju lutem vendosni titullin e pronës.');
        return false;
      }
      if (!formData.price || parseFloat(formData.price) <= 0) {
        setError('Ju lutem vendosni një çmim të vlefshëm në Euro.');
        return false;
      }
      if (!formData.area_m2 || parseFloat(formData.area_m2) <= 0) {
        setError('Ju lutem vendosni sipërfaqen në m².');
        return false;
      }
      if (!formData.settlement_id.trim()) {
        setError('Ju lutem shkruani vendbanimin ose lagjen.');
        return false;
      }
    }
    if (step === 5) {
      if (uploadingVideo) {
        setError('Ju lutem prisni derisa videoja të përfundojë ngarkimin.');
        return false;
      }
      if (formData.images.length === 0) {
        setError('Ju lutem ngarkoni të paktën 1 fotografi të pronës.');
        return false;
      }
    }
    if (step === 6) {
      if (!formData.seller_name.trim()) {
        setError('Ju lutem plotësoni emrin e shitësit.');
        return false;
      }
      if (!formData.seller_phone.trim()) {
        setError('Ju lutem plotësoni numrin e telefonit për kontakt.');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 8));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit property and proceed according to selected plan (Free, Weekly, Monthly)
  const handleProceedToPayment = async () => {
    setSubmitting(true);
    setError(null);

    try {
      if (!currentUser) {
        throw new Error('Duhet të jeni i kyçur në llogari për të publikuar shpalljen. Ju lutem kyçuni së pari.');
      }

      // Validate mandatory fields
      if (!formData.title?.trim()) {
        setCurrentStep(3);
        throw new Error('Ju lutem vendosni titullin e pronës në Hapin 3.');
      }
      if (!formData.price || Number(formData.price) <= 0) {
        setCurrentStep(3);
        throw new Error('Ju lutem vendosni një çmim të vlefshëm në Hapin 3.');
      }
      if (!formData.municipality_id) {
        setCurrentStep(3);
        throw new Error('Ju lutem zgjidhni komunën në Hapin 3.');
      }

      // Submit complete property data to backend (always 100% free & no expiration)
      const encodedPanoramas = panoramaScenes.map((scene) =>
        encodePanoramaUrl(scene.cleanUrl, scene.label)
      );
      const isReel = videoOrientation === 'reel';
      const payload = {
        ...formData,
        description: encodeExtraSpecs(formData.description || '', extraFeatures, {
          kitchen: !isLand && !isCommercial ? formData.kitchen_type : undefined,
          orientation: !isLand && !isCommercial ? formData.orientation : undefined,
        }),
        images: [...formData.images, ...encodedPanoramas],
        video_file_url: formData.video_file_url
          ? withReelHash(formData.video_file_url, isReel)
          : '',
        video_url: formData.video_url
          ? withReelHash(formData.video_url, isReel)
          : '',
        planId: 'free',
      };

      const targetUrl = editPropertyId
        ? `/api/properties/${encodeURIComponent(editPropertyId)}`
        : '/api/properties';
      const res = await fetch(targetUrl, {
        method: editPropertyId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {}

      if (res.status === 413) {
        throw new Error('Fotografitë ose videot janë shumë të mëdha për serverin. Ju lutem zvogëloni numrin e fotove ose përdorni link të videos.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || `Dështoi ruajtja e pronës (HTTP ${res.status}).`);
      }

      if (data.redirectUrl) {
        router.push(data.redirectUrl);
        return;
      }

      router.push(`/prona/${editPropertyId || data.propertyId}`);
    } catch (err: any) {
      setError(err.message || 'Dështoi ruajtja e pronës.');
      setSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isLand = formData.property_type === 'Truall' || formData.property_type === 'Tokë bujqësore';
  const isCommercial = [
    'Lokal afarist', 
    'Zyrë', 
    'Depo', 
    'Ndërtesë', 
    'Objekt industrial', 
    'Objekt komercial'
  ].includes(formData.property_type);

  if (!checkingAuth && !currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Header />

        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-xl text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Kërkohet Llogari e Verifikuar</span>
              </div>
              <h1 className="text-2xl font-black text-[#0B192C]">Publikoni Pronën Tuaj</h1>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Për të publikuar një shpallje në PronaX dhe për të menaxhuar njoftimet nga blerësit, ju lutem kyçuni në llogarinë tuaj ose regjistrohuni falas brenda 1 minute.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/kycu?redirectTo=/publiko"
                className="w-full py-3.5 px-5 rounded-2xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md text-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Kyçu në Llogari</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/regjistrohu"
                className="w-full py-3.5 px-5 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 text-sm transition-all text-center"
              >
                Nuk keni llogari? Regjistrohu Falas
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Wizard Steps Breadcrumb */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span className="text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Hapi {currentStep} nga 8</span>
            </span>
            <span className="text-emerald-600 font-semibold">100% Falas • Pa Afat Skadimi</span>
          </div>

          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-600 h-full transition-all duration-300"
              style={{ width: `${(currentStep / 8) * 100}%` }}
            />
          </div>

          {/* Steps title bar */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight">
              {currentStep === 1 && 'Hapi 1: Zgjidhni Qëllimin e Pronës'}
              {currentStep === 2 && 'Hapi 2: Zgjidhni Kategorinë e Pronës'}
              {currentStep === 3 && 'Hapi 3: Informacionet Bazë & Vendndodhja në Kosovë'}
              {currentStep === 4 && 'Hapi 4: Specifikat dhe Detajet e Pronës'}
              {currentStep === 5 && 'Hapi 5: Fotografitë dhe Mediat (1–30 Foto)'}
              {currentStep === 6 && 'Hapi 6: Informacionet e Shitësit'}
              {currentStep === 7 && 'Hapi 7: Pamja Paraprake e Shpalljes'}
              {currentStep === 8 && (editPropertyId ? 'Hapi 8: Konfirmimi & Ruajtja e Ndryshimeve' : 'Hapi 8: Konfirmimi & Publikimi Falas')}
            </h1>
            {editPropertyId && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold shrink-0">
                {loadingEdit ? 'Duke ngarkuar të dhënat...' : 'Duke edituar pronën'}
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Wizard Card Body */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm">
          {/* STEP 1: Purpose */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <p className="text-xs text-slate-500">A dëshironi ta shisni apo ta lëshoni me qira këtë pronë?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => updateField('listing_type', 'shitje')}
                  className={`p-6 rounded-2xl border-2 text-left transition-all ${
                    formData.listing_type === 'shitje'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-lg font-black text-[#0B192C] block">Në Shitje</span>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Për prona që ofrohen për shitblerje të plotë.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateField('listing_type', 'qira')}
                  className={`p-6 rounded-2xl border-2 text-left transition-all ${
                    formData.listing_type === 'qira'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-lg font-black text-[#0B192C] block">Me Qira</span>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Për qiradhënie mujore ose afatgjatë.
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Category */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <p className="text-xs text-slate-500">Përzgjidhni llojin e saktë të patundshmërisë:</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {PROPERTY_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateField('property_type', cat.label)}
                    className={`p-4 rounded-xl border text-center transition-all text-xs font-bold ${
                      formData.property_type === cat.label
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Basic Info & Kosovo Municipality */}
          {currentStep === 3 && (
            <div className="space-y-5 text-xs">
              {/* Listing Helper Box */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-slate-850 border border-emerald-200/80 dark:border-emerald-800/50 shadow-sm">
                <div>
                  <h4 className="font-bold text-slate-850 dark:text-white text-xs sm:text-sm">
                    Ndihmë me tekstin e shpalljes
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Krijoni shpejt një titull dhe përshkrim të qartë bazuar në të dhënat e pronës.
                  </p>
                </div>
                <AIListingAssistantModal
                  formData={{
                    propertyType: formData.property_type,
                    listingType: formData.listing_type as 'shitje' | 'qira',
                    municipality: formData.municipality_id,
                    price: Number(formData.price) || 0,
                    areaM2: Number(formData.area_m2) || undefined,
                    bedrooms: Number(formData.bedrooms) || undefined,
                    bathrooms: Number(formData.bathrooms) || undefined,
                    floor: Number(formData.floor) || undefined,
                    userNotes: formData.description,
                  }}
                  onApply={({ title, description }) => {
                    updateField('title', title);
                    updateField('description', description);
                  }}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Titulli i Shpalljes *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="psh. Banesë luksoze me 2 dhoma në Bregun e Diellit"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Çmimi në Euro (€) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => updateField('price', e.target.value)}
                    placeholder="psh. 95000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sipërfaqja në m² *</label>
                  <input
                    type="number"
                    value={formData.area_m2}
                    onChange={(e) => updateField('area_m2', e.target.value)}
                    placeholder="psh. 85"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Kosovo 38 Municipalities Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Komuna (Republika e Kosovës) *</label>
                  <select
                    value={formData.municipality_id}
                    onChange={(e) => handleMunicipalityChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {KOSOVO_MUNICIPALITIES.map((mun) => (
                      <option key={mun.id} value={mun.name}>
                        {mun.name} ({mun.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="publiko-settlement" className="font-bold text-slate-700 block mb-1">
                    Vendbanimi / Lagjja *
                  </label>
                  <input
                    id="publiko-settlement"
                    type="text"
                    list={settlementListId}
                    value={formData.settlement_id}
                    onChange={(e) => updateField('settlement_id', e.target.value)}
                    placeholder="Shkruani lagjen ose fshatin (p.sh. Bregu i Diellit, Vitomiricë)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                  <datalist id={settlementListId}>
                    {selectedMunicipality.settlements.map((s) => (
                      <option key={s.id} value={s.name} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Rruga / Adresa e Përafërt</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="psh. Rruga Gazmend Zajmi, Hyrja 2"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <LocationPickerMap
                lat={formData.lat}
                lng={formData.lng}
                municipalityName={selectedMunicipality.name}
                onChange={(newLat, newLng) => {
                  setFormData((prev) => ({ ...prev, lat: newLat, lng: newLng }));
                }}
              />

              <div>
                <label className="font-bold text-slate-700 block mb-1">Përshkrimi i Detajuar</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Shpjegoni orientimin, organizimin e brendshëm, afërsinë me shkollat, transportin publik etj."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Conditional Property Details */}
          {currentStep === 4 && (
            <div className="space-y-5 text-xs">
              {/* If Apartment or House */}
              {!isLand && !isCommercial && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Dhoma Gjumi</label>
                      <select 
                        value={formData.bedrooms}
                        onChange={(e) => updateField('bedrooms', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Sallone / Dhoma Dite</label>
                      <select 
                        value={formData.living_rooms}
                        onChange={(e) => updateField('living_rooms', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>1</option><option>2</option><option>3</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Banjo / WC</label>
                      <select 
                        value={formData.bathrooms}
                        onChange={(e) => updateField('bathrooms', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>1</option><option>2</option><option>3</option><option>4+</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Kati</label>
                      <input 
                        type="number"
                        value={formData.floor}
                        onChange={(e) => updateField('floor', e.target.value)}
                        placeholder="p.sh. 0 për përdhes"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Gjithsej Kate</label>
                      <input 
                        type="number"
                        value={formData.total_floors}
                        onChange={(e) => updateField('total_floors', e.target.value)}
                        placeholder="p.sh. 7"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Viti i Ndërtimit</label>
                      <input 
                        type="number"
                        value={formData.year_built}
                        onChange={(e) => updateField('year_built', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Kuzhina</label>
                      <select
                        value={formData.kitchen_type}
                        onChange={(e) => updateField('kitchen_type', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="E hapur me sallon">E hapur me sallon</option>
                        <option value="E veçantë">E veçantë</option>
                        <option value="E mobiluar me pajisje">E mobiluar me pajisje</option>
                        <option value="Pa kuzhinë">Pa kuzhinë</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Mobilimi</label>
                      <select 
                        value={formData.furnished}
                        onChange={(e) => updateField('furnished', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="po">Plotësisht e mobiluar</option>
                        <option value="gjysme">Pjesërisht e mobiluar</option>
                        <option value="jo">E pamobiluar</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Lloji i Ngrohjes</label>
                      <select 
                        value={formData.heating_type}
                        onChange={(e) => updateField('heating_type', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>Termokos (Ngrohje Qendrore)</option>
                        <option>Ngrohje me Rrymë</option>
                        <option>Pompë Termike</option>
                        <option>Pelet / Dru</option>
                        <option>Gazi</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Orientimi</label>
                      <select
                        value={formData.orientation}
                        onChange={(e) => updateField('orientation', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="">Zgjidh orientimin</option>
                        <option value="Jug">Jug</option>
                        <option value="Lindje">Lindje</option>
                        <option value="Perëndim">Perëndim</option>
                        <option value="Veri">Veri</option>
                        <option value="Jug-Lindje">Jug-Lindje</option>
                        <option value="Jug-Perëndim">Jug-Perëndim</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 space-y-2">
                    <span className="font-bold text-slate-700 block">Veçori &amp; Pajisje</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input 
                          type="checkbox" 
                          checked={formData.balcony}
                          onChange={(e) => updateField('balcony', e.target.checked)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>Ballkon</span>
                      </label>

                      <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input 
                          type="checkbox" 
                          checked={formData.parking}
                          onChange={(e) => updateField('parking', e.target.checked)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>Parking / Garazh</span>
                      </label>

                      <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input 
                          type="checkbox" 
                          checked={formData.elevator}
                          onChange={(e) => updateField('elevator', e.target.checked)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>Ashensor</span>
                      </label>

                      <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input 
                          type="checkbox" 
                          checked={formData.air_conditioning}
                          onChange={(e) => updateField('air_conditioning', e.target.checked)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>Klimatizim</span>
                      </label>

                      {EXTRA_FEATURE_OPTIONS.filter((opt) => opt.group === 'residential').map((opt) => (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={extraFeatures.includes(opt.key)}
                            onChange={() => toggleExtraFeature(opt.key)}
                            className="w-4 h-4 text-emerald-600 rounded"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* If Land */}
              {isLand && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Kategoria e Tokës</label>
                      <select 
                        value={formData.land_category}
                        onChange={(e) => updateField('land_category', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>Ndërtimore</option>
                        <option>Bujqësore</option>
                        <option>Industriale</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {EXTRA_FEATURE_OPTIONS.filter((opt) => opt.group === 'land').map((opt) => (
                      <label
                        key={opt.key}
                        className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={extraFeatures.includes(opt.key)}
                          onChange={() => toggleExtraFeature(opt.key)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* If Commercial */}
              {isCommercial && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">Qëllimi i Përdorimit</label>
                      <input 
                        type="text"
                        value={formData.commercial_usage}
                        onChange={(e) => updateField('commercial_usage', e.target.value)}
                        placeholder="psh. Zyra, Klinikë, Bankë, Restorant"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Hapësira / Zyra</label>
                      <input 
                        type="number"
                        value={formData.commercial_rooms}
                        onChange={(e) => updateField('commercial_rooms', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Banjo / WC</label>
                      <select
                        value={formData.bathrooms}
                        onChange={(e) => updateField('bathrooms', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option>1</option><option>2</option><option>3</option><option>4+</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Kati</label>
                      <input
                        type="number"
                        value={formData.floor}
                        onChange={(e) => updateField('floor', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Viti i Ndërtimit</label>
                      <input
                        type="number"
                        value={formData.year_built}
                        onChange={(e) => updateField('year_built', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={formData.parking}
                        onChange={(e) => updateField('parking', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                      <span>Parking / Garazh</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={formData.elevator}
                        onChange={(e) => updateField('elevator', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                      <span>Ashensor</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={formData.air_conditioning}
                        onChange={(e) => updateField('air_conditioning', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                      <span>Klimatizim</span>
                    </label>
                    {EXTRA_FEATURE_OPTIONS.filter((opt) => opt.group === 'commercial').map((opt) => (
                      <label
                        key={opt.key}
                        className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={extraFeatures.includes(opt.key)}
                          onChange={() => toggleExtraFeature(opt.key)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Images & Media */}
          {currentStep === 5 && (
            <div className="space-y-6 text-xs">
              {/* Hidden file inputs for Native File Explorer / Gallery */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                onChange={handleVideoUpload}
                className="hidden"
              />

              <div>
                <span className="font-bold text-slate-800 text-sm block mb-1">
                  Fotografitë e Pronës (1 deri 30 Foto)
                </span>
                <p className="text-slate-500">
                  Zgjidhni foto reale nga kompjuteri ose galeria e telefonit. Formatet: JPG, PNG, WEBP (deri 10 MB për foto).
                </p>
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {formData.images.map((imgUrl, idx) => (
                  <div 
                    key={idx} 
                    className={`relative rounded-2xl overflow-hidden border-2 aspect-video bg-slate-100 group shadow-xs ${
                      formData.cover_image_index === idx ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-slate-200'
                    }`}
                  >
                    <img src={imgUrl} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                    
                    {formData.cover_image_index === idx && (
                      <span className="absolute top-2 left-2 bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow">
                        Kryesore
                      </span>
                    )}

                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateField('cover_image_index', idx)}
                        className="p-1.5 rounded-lg bg-white/90 text-slate-800 hover:bg-white transition-colors"
                        title="Vendos si foto kryesore"
                      >
                        <Star className="w-4 h-4 text-amber-500 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                        title="Fshij foton"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add Photo Button (Triggers Native File Explorer / Phone Gallery) */}
                {formData.images.length < 30 && (
                  <button
                    type="button"
                    onClick={handleTriggerPhotoSelect}
                    className="rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/30 hover:bg-emerald-50/70 hover:border-emerald-600 aspect-video flex flex-col items-center justify-center gap-1.5 text-emerald-800 transition-all cursor-pointer group p-2 text-center"
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-4 h-4 text-emerald-700" />
                    </div>
                    <span className="font-bold text-[11px]">Shto Foto nga Pajisja</span>
                    <span className="text-[10px] text-slate-400">Explorer / Galeri</span>
                  </button>
                )}
              </div>

              {/* Photo Count Status */}
              <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1">
                <span>Fotografi të zgjedhura: <strong>{formData.images.length} / 30</strong></span>
                {formData.images.length === 0 && (
                  <span className="text-amber-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Së paku 1 foto kërkohet për publikim
                  </span>
                )}
              </div>

              {/* Video Section: File Upload from Device + YouTube/Vimeo Link */}
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div>
                  <span className="font-bold text-slate-800 text-sm block mb-1">
                    Video e Pronës (Opsionale)
                  </span>
                  <p className="text-slate-500">
                    Mund të ngarkoni një video drejtpërdrejt nga pajisja ose të vendosni një lidhje nga YouTube/Vimeo.
                  </p>
                </div>

                {/* Video Format Selector (16:9 Landscape vs 9:16 Vertical Reel) */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-600 mr-1">Formati i Videos:</span>
                  <button
                    type="button"
                    onClick={() => setVideoOrientation('landscape')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                      videoOrientation === 'landscape'
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video Horizontale (16:9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoOrientation('reel')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                      videoOrientation === 'reel'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>Video Reel Vertikale (9:16)</span>
                  </button>
                </div>

                {/* Local Video Upload Option */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileVideo className="w-4 h-4 text-emerald-600" />
                      <span className="font-bold text-slate-700">Ngarko Video nga Pajisja (MP4, WEBM)</span>
                    </div>
                    {formData.video_file_name && (
                      <button
                        type="button"
                        onClick={handleRemoveVideo}
                        className="text-red-600 hover:text-red-700 font-bold text-[11px] flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hiq videon
                      </button>
                    )}
                  </div>

                  {videoUploadError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{videoUploadError}</span>
                    </div>
                  )}

                  {uploadingVideo ? (
                    <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-emerald-200">
                      <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-800">Duke ngarkuar videon në server...</div>
                        <div className="text-[10px] text-slate-500">Ju lutem prisni derisa ngarkimi të përfundojë</div>
                      </div>
                    </div>
                  ) : formData.video_file_url ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-emerald-200">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-800 truncate">{formData.video_file_name}</div>
                          <div className="text-[10px] text-emerald-700">Video u ruajt dhe do të shfaqet publikisht pas publikimit</div>
                        </div>
                      </div>
                      <div
                        className={
                          videoOrientation === 'reel'
                            ? 'rounded-2xl overflow-hidden bg-black aspect-[9/16] max-w-[240px] mx-auto border border-slate-200'
                            : 'rounded-xl overflow-hidden bg-black aspect-video border border-slate-200'
                        }
                      >
                        <video
                          src={videoLocalPreview || formData.video_file_url}
                          controls
                          playsInline
                          preload="metadata"
                          onLoadedMetadata={(e) => {
                            const v = e.currentTarget;
                            if (v.videoWidth > 0 && v.videoHeight > v.videoWidth) {
                              setVideoOrientation('reel');
                            }
                          }}
                          className={videoOrientation === 'reel' ? 'w-full h-full object-cover' : 'w-full h-full object-contain'}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleTriggerVideoSelect}
                      className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/30 text-slate-600 hover:text-emerald-700 font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4 text-emerald-600" />
                      <span>Zgjidh Video nga Skedarët / Galeria</span>
                    </button>
                  )}
                </div>

                {/* YouTube / Vimeo Link Option */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ose Vendosni Link të Videos (YouTube / Shorts / Vimeo)</label>
                  <input
                    type="url"
                    value={formData.video_url}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateField('video_url', val);
                      if (isReelVideoUrl(val)) {
                        setVideoOrientation('reel');
                      }
                    }}
                    placeholder="https://www.youtube.com/watch?v=... ose https://vimeo.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              {/* 360° Virtual Tour Section */}
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <input
                  ref={panoramaInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handlePanoramaUpload}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-emerald-600" />
                      <span>Tur Virtual 360° (Opsionale, deri 6 pamje • max 250 MB)</span>
                    </span>
                    <p className="text-slate-500 mt-0.5">
                      Ngarkoni foto panoramike 360° (equirectangular ose panoramë e gjerë) për blerësit që duan të shikojnë dhomat interaktivisht.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => panoramaInputRef.current?.click()}
                    disabled={panoramaScenes.length >= 6}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Shto Pamje 360° ({panoramaScenes.length}/6)</span>
                  </button>
                </div>

                {panoramaScenes.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {panoramaScenes.map((scene, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                      >
                        <div className="relative rounded-xl overflow-hidden aspect-[2/1] bg-slate-900">
                          <img
                            src={scene.cleanUrl}
                            alt={scene.label}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                            360°
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemovePanorama(idx)}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-rose-600 text-white transition-colors"
                            title="Hiq pamjen 360°"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={scene.label}
                          onChange={(e) => handlePanoramaLabelChange(idx, e.target.value)}
                          placeholder="Emri i dhomës (p.sh. Salloni, Kuzhina)"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: Seller Information */}
          {currentStep === 6 && (
            <div className="space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-3 mb-2">
                <button
                  type="button"
                  onClick={() => updateField('seller_type', 'private')}
                  className={`p-3.5 rounded-xl border text-center font-bold ${
                    formData.seller_type === 'private' ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'border-slate-200 text-slate-700'
                  }`}
                >
                  Shitës Privat (Pronar)
                </button>
                <button
                  type="button"
                  onClick={() => updateField('seller_type', 'agency')}
                  className={`p-3.5 rounded-xl border text-center font-bold ${
                    formData.seller_type === 'agency' ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'border-slate-200 text-slate-700'
                  }`}
                >
                  Agjenci e Patundshmërive
                </button>
              </div>

              {formData.seller_type === 'agency' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Emri i Agjencisë *</label>
                  <input
                    type="text"
                    value={formData.agency_name}
                    onChange={(e) => updateField('agency_name', e.target.value)}
                    placeholder="psh. Agjencia PronaX Real Estate"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Emri dhe Mbiemri i Kontaktit *</label>
                  <input
                    type="text"
                    value={formData.seller_name}
                    onChange={(e) => updateField('seller_name', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Numri i Telefonit *</label>
                  <input
                    type="tel"
                    value={formData.seller_phone}
                    onChange={(e) => updateField('seller_phone', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Adresa për Njoftime *</label>
                <input
                  type="email"
                  value={formData.seller_email}
                  onChange={(e) => updateField('seller_email', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.whatsapp_available}
                    onChange={(e) => updateField('whatsapp_available', e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span>Ky numër telefoni ka WhatsApp aktiv për kontakte të shpejta</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.hide_phone_publicly}
                    onChange={(e) => updateField('hide_phone_publicly', e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span>Fshih numrin e telefonit publikisht (blerësit do t'ju kontaktojnë vetëm me mesazh të brendshëm)</span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 7: Live Public Preview */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-600" />
                <span>Kjo është pamja e saktë se si do të duket prona juaj publikisht në PronaX pas aktivizimit.</span>
              </div>

              {/* Mock Property Card */}
              <div className="rounded-3xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                <div className="relative aspect-video bg-slate-900">
                  {formData.images.length > 0 ? (
                    <img 
                      src={formData.images[formData.cover_image_index] || formData.images[0]} 
                      alt="Foto Ballore" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                      <Camera className="w-8 h-8 text-slate-500" />
                      <span className="text-xs">Ende pa fotografi të zgjedhur</span>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-xs px-3 py-1 rounded-lg">
                    {formData.listing_type === 'shitje' ? 'Në Shitje' : 'Me Qira'}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white font-black text-lg px-3 py-1 rounded-lg">
                    {Number(formData.price || 0).toLocaleString()} €
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="text-xl font-black text-[#0B192C]">{formData.title || 'Titulli i Pronës'}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>{formData.settlement_id}, {formData.municipality_id} (Kosovë)</span>
                  </div>

                  <div className="flex gap-4 pt-2 border-t border-slate-100 text-xs text-slate-700 font-semibold">
                    <span>{formData.area_m2} m²</span>
                    <span>•</span>
                    <span>{formData.property_type}</span>
                    <span>•</span>
                    <span>{formData.bedrooms} Dhoma Gjumi</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 pt-2">
                    {formData.description || 'Përshkrimi i pronës...'}
                  </p>
                </div>
              </div>

              <PropertyVideoSection
                videoFileUrl={
                  formData.video_file_url || videoLocalPreview
                    ? withReelHash(formData.video_file_url || videoLocalPreview, videoOrientation === 'reel')
                    : ''
                }
                videoUrl={formData.video_url ? withReelHash(formData.video_url, videoOrientation === 'reel') : ''}
                allowBlobPreview
                title="Video Prezantimi (Pamje)"
              />

              {panoramaScenes.length > 0 && (
                <VirtualTour360Viewer
                  scenes={panoramaScenes.map((scene, idx) =>
                    decodePanoramaScene(encodePanoramaUrl(scene.cleanUrl, scene.label), idx)
                  )}
                  title="Tur Virtual 360° (Pamje)"
                />
              )}
            </div>
          )}

          {/* STEP 8: Konfirmimi & Publikimi Falas */}
          {currentStep === 8 && (
            <div className="space-y-6 py-4">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-[#0B192C]">Gati për Publikim Falas!</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Publikimi i pronave në PronaX është <strong>100% falas për të gjithë</strong> — pa abonime, pa kartelë bankare dhe pa datë skadimi.
                </p>
              </div>

              <div className="max-w-lg mx-auto rounded-2xl p-6 border-2 border-emerald-500 bg-emerald-50/50 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase tracking-wider text-emerald-700">PUBLIKIM FALAS</span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                    Pa Afat Skadimi
                  </span>
                </div>
                <div>
                  <span className="text-3xl font-black text-slate-900">0 €</span>
                  <span className="text-xs text-slate-500 ml-1">/ përgjithmonë</span>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Publikim i menjëhershëm pa pagesë dhe pa limit shpalljesh</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Shpallja nuk skadon — qëndron aktive derisa ta fshini ju</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Shfaqje e menjëhershme në katalog dhe në hartën interaktive</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Njoftime me email dhe në faqe kur dikush interesohet</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2 max-w-md mx-auto space-y-3">
                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  disabled={submitting}
                  className="w-full py-4 px-6 rounded-2xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-xl shadow-emerald-700/20 text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                      <span>{editPropertyId ? 'Ruaj Ndryshimet Tani' : 'Publiko Pronën Falas Tani'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Wizard Controls Footer */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Prapa</span>
              </button>
            ) : <div />}

            {currentStep < 8 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <span>Vazhdo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
