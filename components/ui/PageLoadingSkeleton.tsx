import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export type SkeletonVariant = 'detail' | 'listings' | 'map' | 'directory' | 'dashboard';

export default function PageLoadingSkeleton({ variant = 'listings' }: { variant?: SkeletonVariant }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />

      {variant === 'detail' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-5">
              <div className="aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4 border border-slate-100 dark:border-slate-800">
                <div className="h-7 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="grid grid-cols-4 gap-3 pt-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl" />
                  ))}
                </div>
                <div className="space-y-2 pt-3">
                  <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded" />
                  <div className="h-4 w-5/6 bg-slate-100 dark:bg-slate-800 rounded" />
                  <div className="h-4 w-2/3 bg-slate-100 dark:bg-slate-800 rounded" />
                </div>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4 border border-slate-100 dark:border-slate-800">
                <div className="h-9 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                <div className="h-4 w-28 bg-slate-100 dark:bg-slate-800 rounded" />
                <div className="h-12 w-full bg-emerald-500/20 rounded-2xl" />
                <div className="h-12 w-full bg-slate-100 dark:bg-slate-800 rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
      )}

      {variant === 'listings' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
          <div className="h-14 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800">
                <div className="aspect-video bg-slate-200 dark:bg-slate-800" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-3 w-2/3 bg-slate-100 dark:bg-slate-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {variant === 'map' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[70vh]">
            <div className="lg:col-span-5 space-y-3 overflow-hidden">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800" />
              ))}
            </div>
            <div className="lg:col-span-7 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          </div>
        </main>
      )}

      {variant === 'directory' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-32 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800" />
            ))}
          </div>
        </main>
      )}

      {variant === 'dashboard' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800" />
            ))}
          </div>
          <div className="h-80 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800" />
        </main>
      )}

      <Footer />
    </div>
  );
}
