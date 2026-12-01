'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

function FreeListingNotice() {
  const params = useParams();
  const propertyId = params?.propertyId as string;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 text-center space-y-5 w-full">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C]">
            Publikimi është 100% Falas!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Në PronaX nuk ka më pagesa me kartelë, abonime apo datë skadimi. Shpalljet publikohen falas dhe qëndrojnë aktive përgjithmonë.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            {propertyId && (
              <Link
                href={`/prona/${propertyId}`}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Shiko Pronën</span>
              </Link>
            )}
            <Link
              href="/dashboard/pronat"
              className="px-6 py-3 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>Pronat e Mia</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <FreeListingNotice />
    </Suspense>
  );
}
