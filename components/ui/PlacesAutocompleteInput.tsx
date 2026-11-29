'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Search, Loader2, MapPin, X } from 'lucide-react';
import { useGooglePlacesAutocomplete, PlacePrediction } from '@/hooks/useGooglePlacesAutocomplete';

interface PlacesAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectPlace: (prediction: PlacePrediction, coords: { lat: number; lng: number } | null) => void;
  municipalityName?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function PlacesAutocompleteInput({
  value,
  onChange,
  onSelectPlace,
  municipalityName,
  placeholder = 'Kërko adresën ose lagjen...',
  className = '',
  disabled = false,
}: PlacesAutocompleteInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const {
    query,
    setQuery,
    predictions,
    loading,
    ready,
    hasKey,
    geocodePrediction,
    clearPredictions,
  } = useGooglePlacesAutocomplete({ municipalityName });

  // Keep external value in sync with internal query
  useEffect(() => {
    setQuery(value);
  }, [value, setQuery]);

  useEffect(() => {
    setOpen(predictions.length > 0 && !selecting);
  }, [predictions, selecting]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        clearPredictions();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [clearPredictions]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    setQuery(val);
    setSelecting(false);
  };

  const handleSelect = async (prediction: PlacePrediction) => {
    setSelecting(true);
    setOpen(false);
    clearPredictions();

    // Show the main_text in the input right away
    const displayText = prediction.main_text;
    onChange(displayText);
    setQuery(displayText);

    // Geocode in the background
    const coords = await geocodePrediction(prediction);
    onSelectPlace(prediction, coords);
    setSelecting(false);
  };

  const handleClear = () => {
    onChange('');
    setQuery('');
    clearPredictions();
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Input */}
      <div className="relative flex items-center">
        {loading || selecting ? (
          <Loader2 className="w-3.5 h-3.5 text-emerald-500 absolute left-3 animate-spin pointer-events-none" />
        ) : (
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
        )}
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => predictions.length > 0 && setOpen(true)}
          placeholder={
            !hasKey
              ? placeholder + ' (shto GOOGLE_MAPS_API_KEY për autocomplete)'
              : placeholder
          }
          disabled={disabled}
          className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
          autoComplete="off"
          spellCheck={false}
        />
        {query && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 text-slate-400 hover:text-slate-600"
            tabIndex={-1}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && predictions.length > 0 && (
        <div className="absolute z-[9999] mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
          {predictions.map((pred, i) => (
            <button
              key={pred.place_id + i}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); handleSelect(pred); }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 hover:bg-emerald-50 text-left transition-colors group border-b border-slate-100 last:border-0"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0 group-hover:text-emerald-700" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-slate-900 truncate leading-tight">
                  {pred.main_text}
                </span>
                {pred.secondary_text && (
                  <span className="text-[10px] text-slate-500 truncate mt-0.5 leading-tight">
                    {pred.secondary_text}
                  </span>
                )}
              </div>
            </button>
          ))}
          <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-1">
            <span className="text-[9px] text-slate-400">Powered by</span>
            <span className="text-[9px] font-semibold text-slate-500">Google Maps</span>
          </div>
        </div>
      )}
    </div>
  );
}
