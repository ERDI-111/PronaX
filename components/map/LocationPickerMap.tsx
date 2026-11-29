'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, Navigation, Loader2 } from 'lucide-react';

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  municipalityName: string;
  onChange: (lat: number, lng: number) => void;
}

const KOSOVO_BOUNDS = L.latLngBounds(
  L.latLng(41.80, 19.85),
  L.latLng(43.35, 21.90)
);

export default function LocationPickerMap({
  lat,
  lng,
  municipalityName,
  onChange,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [mapStyle, setMapStyle] = useState<'google' | 'satellite'>('google');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Initialize Leaflet map with Google Maps tiles
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      minZoom: 8,
      maxZoom: 20,
      maxBounds: KOSOVO_BOUNDS,
      maxBoundsViscosity: 0.85,
    });

    const layer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      attribution: '&copy; Google Maps',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20,
    }).addTo(map);
    tileRef.current = layer;

    const pinIcon = L.divIcon({
      className: 'pronax-picker-pin',
      html: `<div style="
        width: 32px; height: 32px;
        background: #059669;
        border: 3px solid #ffffff;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 12px rgba(0,0,0,0.35);
        display: flex; align-items: center; justify-content: center;
      "><div style="width: 10px; height: 10px; background: #fff; border-radius: 50%; transform: rotate(45deg);"></div></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    const marker = L.marker([lat, lng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChangeRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      onChangeRef.current(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    });

    mapRef.current = map;
    markerRef.current = marker;

    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync marker & map view when lat/lng props change externally (e.g. Komuna changed)
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    const current = marker.getLatLng();
    if (Math.abs(current.lat - lat) > 0.0001 || Math.abs(current.lng - lng) > 0.0001) {
      marker.setLatLng([lat, lng]);
      map.setView([lat, lng], 14, { animate: true });
    }
  }, [lat, lng]);

  // Switch between Google Maps street & satellite
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    const layer =
      mapStyle === 'satellite'
        ? L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
            attribution: '&copy; Google Maps Satellite',
            subdomains: ['0', '1', '2', '3'],
            maxZoom: 20,
          })
        : L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            attribution: '&copy; Google Maps',
            subdomains: ['0', '1', '2', '3'],
            maxZoom: 20,
          });
    layer.addTo(map);
    tileRef.current = layer;
  }, [mapStyle]);

  const handleSearchAddress = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchMessage(null);
    try {
      const fullQuery = `${q}, ${municipalityName}, Kosovo`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=xk&q=${encodeURIComponent(fullQuery)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const results = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      if (results && results.length > 0) {
        const newLat = Number(parseFloat(results[0].lat).toFixed(6));
        const newLng = Number(parseFloat(results[0].lon).toFixed(6));
        onChange(newLat, newLng);
        mapRef.current?.setView([newLat, newLng], 16, { animate: true });
        markerRef.current?.setLatLng([newLat, newLng]);
        setSearchMessage(`U gjet: ${results[0].display_name.split(',').slice(0, 2).join(',')}`);
      } else {
        setSearchMessage('Nuk u gjet adresa e saktë. Klikoni direkt mbi hartë për ta vendosur pikën.');
      }
    } catch {
      setSearchMessage('Kërkimi dështoi. Klikoni direkt mbi hartë për ta vendosur pikën.');
    } finally {
      setSearching(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setSearchMessage('GPS nuk mbështetet në këtë shfletues.');
      return;
    }
    setGpsLoading(true);
    setSearchMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newLat = Number(pos.coords.latitude.toFixed(6));
        const newLng = Number(pos.coords.longitude.toFixed(6));
        onChange(newLat, newLng);
        mapRef.current?.setView([newLat, newLng], 16, { animate: true });
        markerRef.current?.setLatLng([newLat, newLng]);
        setGpsLoading(false);
      },
      () => {
        setSearchMessage('Nuk u lejua qasja në GPS. Vendosni pikën me klikim në hartë.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs">
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>Vendndodhja e Saktë në Google Maps *</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMapStyle('google')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
              mapStyle === 'google' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Google Maps
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('satellite')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
              mapStyle === 'satellite' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Satelit
          </button>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 flex items-center gap-1"
          >
            {gpsLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3 text-emerald-600" />}
            GPS
          </button>
        </div>
      </div>

      {/* Address Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchAddress();
              }
            }}
            placeholder={`Kërko rrugën ose lagjen në ${municipalityName} (p.sh. Dardania 1)...`}
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="button"
          onClick={handleSearchAddress}
          disabled={searching}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60"
        >
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Kërko'}
        </button>
      </div>

      {searchMessage && (
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
          {searchMessage}
        </p>
      )}

      {/* Interactive Map */}
      <div
        ref={containerRef}
        className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-slate-200 z-0"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Klikoni mbi hartë ose tërhiqni pikën jeshile te vendi i saktë i pronës.</span>
        <span className="font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </span>
      </div>
    </div>
  );
}
