import React from 'react';
import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Politika e Shërbimit & Ndihma | PronaX Kosovë',
  description: 'Kushtet e shërbimit falas dhe mbështetja për përdoruesit në platformën PronaX.',
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-6 text-sm text-slate-600 leading-relaxed">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Informacion mbi Shërbimin</span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">Politika e Shërbimit & Pyetjet Financiare</h1>
            <p className="text-xs text-slate-400 mt-1">www.pronax.online • Mbështetja PronaX</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Shërbim 100% Falas</h2>
            <p>
              Publikimi i shpalljeve në PronaX është plotësisht falas (0 €) dhe nuk kërkon kartelë bankare ose pagesë paraprake. Si rrjedhojë, nuk ka tarifa aktive për përdoruesit e zakonshëm apo agjencitë.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Kërkesa dhe Pyetje</h2>
            <p>
              Për çdo paqartësi lidhur me llogarinë tuaj, moderimin e pronave apo ndonjë pagesë historike të mëparshme, mund të kontaktoni ekipin tonë në{' '}
              <a href="mailto:pronaxestate@outlook.com" className="font-bold text-emerald-600 underline">
                pronaxestate@outlook.com
              </a>.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
