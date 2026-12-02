'use client';

import React, { useState } from 'react';
import { PenLine, Check, X, AlertCircle, Shield } from 'lucide-react';
import { ListingAssistance } from '@/lib/ai/types';

interface AIListingAssistantModalProps {
  formData: {
    propertyType: string;
    listingType: 'shitje' | 'qira';
    municipality: string;
    settlement?: string;
    price: number;
    areaM2?: number;
    bedrooms?: number;
    bathrooms?: number;
    floor?: number;
    userNotes?: string;
  };
  onApply: (content: { title: string; description: string }) => void;
}

export function AIListingAssistantModal({ formData, onApply }: AIListingAssistantModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ListingAssistance | null>(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');

  const handleGenerate = async () => {
    setIsLoading(true);
    setIsOpen(true);

    try {
      // Përdorim orkestratorin e Agent 2
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'listing_assistant',
          message: JSON.stringify(formData),
          context: formData,
        }),
      });

      const data = await res.json();

      // Përpunojmë përgjigjen
      let parsedAssistance: ListingAssistance;
      try {
        const jsonMatch = data.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedAssistance = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Not JSON');
        }
      } catch {
        // Fallback strukturuar
        const qyteti = formData.municipality || 'Kosovë';
        const lloji = formData.propertyType === 'banese' ? 'Banesë' : formData.propertyType === 'shtepi' ? 'Shtëpi' : 'Pronë';
        const veprimi = formData.listingType === 'qira' ? 'me Qira' : 'në Shitje';
        const siperfaqja = formData.areaM2 ? ` (${formData.areaM2} m²)` : '';

        parsedAssistance = {
          suggestedTitle: `${lloji} ${veprimi} në ${qyteti}${siperfaqja}`,
          suggestedDescription: data.content,
          keywords: [formData.propertyType, formData.listingType, formData.municipality],
          missingFields: formData.areaM2 ? [] : ['Sipërfaqja në m²'],
          qualityScore: formData.areaM2 && formData.price > 0 ? 90 : 70,
          approved: false,
        };
      }

      setResult(parsedAssistance);
      setEditedTitle(parsedAssistance.suggestedTitle);
      setEditedDescription(parsedAssistance.suggestedDescription);
    } catch (err) {
      console.error('Gabim gjatë gjenerimit me AI:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmApply = () => {
    if (editedTitle && editedDescription) {
      onApply({
        title: editedTitle,
        description: editedDescription,
      });
      setIsOpen(false);
    }
  };

  return (
    <div>
      {/* Butoni në formular */}
      <button
        type="button"
        onClick={handleGenerate}
        disabled={isLoading}
        className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-semibold text-xs sm:text-sm rounded-xl border border-emerald-300 dark:border-emerald-700/60 transition-all active:scale-95 shadow-sm"
      >
        <PenLine className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        <span>Përgatit Titullin & Përshkrimin</span>
      </button>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <PenLine className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Ndihmës për Përshkrimin e Shpalljes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tekst i strukturuar nga detajet tuaja — mund ta ndryshoni lirisht
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {isLoading && (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
                  <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-medium">Duke përgatitur tekstin sipas të dhënave të pronës...</p>
                </div>
              )}

              {!isLoading && result && (
                <>
                  {/* Missing fields notice only if applicable */}
                  {result.missingFields.length > 0 && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Këshillë: Përshkrimi bëhet më i plotë nëse shtoni: {result.missingFields.join(', ')}</span>
                    </div>
                  )}

                  {/* Titulli i Sugjeruar */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Titulli i Shpalljes (Mund ta modifikoni):
                    </label>
                    <input
                      type="text"
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      className="w-full text-sm font-semibold p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Përshkrimi i Sugjeruar */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Përshkrimi i Pronës:
                    </label>
                    <textarea
                      rows={6}
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none leading-relaxed"
                    />
                  </div>

                  {/* Aprovimi */}
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                    <Shield className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>
                      Teksti vendoset në formular vetëm pasi të klikoni{' '}
                      <strong>"Vendos në Formular"</strong>.
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Anulo
              </button>

              <button
                type="button"
                onClick={handleConfirmApply}
                disabled={isLoading || !editedTitle || !editedDescription}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow transition-all active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Vendos në Formular</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
