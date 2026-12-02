import React from 'react';
import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CreditCard, ShieldCheck, Clock, CheckCircle2, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Politika e Publikimit Falas | PronaX Kosovë',
  description: 'Publikimi i pronave në PronaX është 100% falas (0 €) dhe pa afat skadimi. Pa kartela bankare dhe pa abonime.',
};

export default function PaymentPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-6 text-sm text-slate-600 leading-relaxed">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Transparenca e Platformës</span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">Politika e Publikimit Falas</h1>
            <p className="text-xs text-slate-400 mt-1">www.pronax.online • Publikim 0 € dhe Pa Afat Skadimi</p>
          </div>

          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-xs font-bold text-emerald-800 uppercase block mb-1">Kosto e Publikimit</span>
            <span className="text-3xl font-black text-[#0B192C]">0.00 € (Falas)</span>
            <span className="text-xs text-slate-600 block mt-1">Pa afat skadimi • Pa limit shpalljesh • Pa kartelë bankare</span>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Publikimi 100% Falas</h2>
            <p>
              Publikimi i pronave në PronaX është tërësisht falas për shitësit privatë dhe agjencitë e patundshmërive në të gjitha 38 komunat e Kosovës:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs">
              <li><strong>Shpallje pa limit:</strong> Publikoni banesa, shtëpi, troje dhe lokale pa asnjë kosto.</li>
              <li><strong>Pa afat skadimi:</strong> Prona juaj mbetet aktive në kërkim dhe në hartë derisa ju vetë ta fshini.</li>
              <li><strong>Pa kartela apo abonime:</strong> PronaX nuk kërkon të dhëna bankare dhe nuk aplikon asnjë tarifë automatike.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Përgjegjësia dhe Ndërmjetësimi</h2>
            <p>
              Çdo marrëveshje shitblerjeje ose qiraje kryhet drejtpërdrejt ndërmjet pronarit/agjencisë dhe palës së interesuar, pa komisione nga platforma PronaX.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
