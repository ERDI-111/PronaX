'use client';

import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function UserPaymentsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C]">
            Publikimi në PronaX është 100% Falas
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Nuk ka më abonime, tarifa apo pagesa me kartelë. Të gjitha shpalljet e pronave publikohen falas dhe nuk kanë afat skadimi.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/publiko"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-colors"
            >
              <span>Publiko Pronë Falas</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/pronat"
              className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Menaxho Pronat e Mia
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
