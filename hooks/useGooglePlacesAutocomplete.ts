'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface PlacePrediction {
  place_id: string;
  description: string;
  main_text: string;
  secondary_text: string;
  lat?: number;
  lng?: number;
}

/** Loads the Google Maps JS API script once per page lifecycle. */
function loadGoogleMapsScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return resolve();
    if ((window as any).google?.maps?.places) return resolve();

    const existing = document.getElementById('pronax-gmaps-script');
    if (existing) {
      // Script is loading — wait for it
      const check = setInterval(() => {
        if ((window as any).google?.maps?.places) {
          clearInterval(check);
          resolve();
        }
      }, 100);
      setTimeout(() => { clearInterval(check); reject(new Error('Google Maps load timeout')); }, 10000);
      return;
    }

    const script = document.createElement('script');
    script.id = 'pronax-gmaps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=sq&region=XK`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Maps API failed to load'));
    document.head.appendChild(script);
  });
}

/**
 * Returns Google Places Autocomplete predictions as the user types.
 * Falls back gracefully when no API key is configured.
 */
export function useGooglePlacesAutocomplete(opts?: {
  /** Restrict to a Kosovo municipality bounding box */
  municipalityName?: string;
  /** Minimum characters before triggering autocomplete */
  minChars?: number;
}) {
  const { municipalityName, minChars = 2 } = opts ?? {};
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
  const hasKey = Boolean(apiKey && apiKey.length > 10);

  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  const autocompleteServiceRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load Google Maps SDK once
  useEffect(() => {
    if (!hasKey) return;
    loadGoogleMapsScript(apiKey)
      .then(() => {
        const g = (window as any).google;
        autocompleteServiceRef.current = new g.maps.places.AutocompleteService();
        geocoderRef.current = new g.maps.Geocoder();
        setReady(true);
      })
      .catch((err) => console.warn('[PlacesAutocomplete]', err));
  }, [apiKey, hasKey]);

  // Fetch predictions when query changes
  useEffect(() => {
    if (!ready || !autocompleteServiceRef.current) return;
    if (query.length < minChars) { setPredictions([]); return; }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      const request: any = {
        input: municipalityName ? `${query}, ${municipalityName}, Kosovo` : `${query}, Kosovo`,
        componentRestrictions: { country: 'xk' },
        language: 'sq',
      };
      autocompleteServiceRef.current.getPlacePredictions(
        request,
        (results: any[] | null, status: string) => {
          setLoading(false);
          if (status === 'OK' && results) {
            setPredictions(
              results.slice(0, 6).map((r) => ({
                place_id: r.place_id,
                description: r.description,
                main_text: r.structured_formatting?.main_text ?? r.description,
                secondary_text: r.structured_formatting?.secondary_text ?? '',
              }))
            );
          } else {
            setPredictions([]);
          }
        }
      );
    }, 220);
  }, [query, ready, municipalityName, minChars]);

  /** Geocode a prediction to get lat/lng */
  const geocodePrediction = useCallback(
    (prediction: PlacePrediction): Promise<{ lat: number; lng: number } | null> => {
      return new Promise((resolve) => {
        if (!geocoderRef.current) return resolve(null);
        geocoderRef.current.geocode(
          { placeId: prediction.place_id },
          (results: any[], status: string) => {
            if (status === 'OK' && results[0]) {
              const loc = results[0].geometry.location;
              resolve({ lat: loc.lat(), lng: loc.lng() });
            } else {
              resolve(null);
            }
          }
        );
      });
    },
    []
  );

  const clearPredictions = useCallback(() => setPredictions([]), []);

  return {
    query,
    setQuery,
    predictions,
    loading,
    ready: hasKey ? ready : false,
    hasKey,
    geocodePrediction,
    clearPredictions,
  };
}
