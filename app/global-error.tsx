'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error boundary caught:', error);
  }, [error]);

  return (
    <html lang="sq">
      <body className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-[#0B192C] font-sans px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-lg">
          <h2 className="text-xl font-black mb-2">Gabim në sistem — PronaX</h2>
          <p className="text-sm text-slate-600 mb-6">
            Ndodhi një gabim gjatë ngarkimit të aplikacionit. Ju lutem provoni përsëri.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-bold"
          >
            Rifresko faqen
          </button>
        </div>
      </body>
    </html>
  );
}
