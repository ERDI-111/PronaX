import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-sm">
          <div className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black tracking-widest mb-4">
            404
          </div>
          <h1 className="text-2xl font-black text-[#0B192C] dark:text-white mb-2">
            Faqja nuk u gjet
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Faqja ose shpallja që po kërkoni nuk ekziston më ose është zhvendosur.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Kthehu në Ballinë</span>
            </Link>
            <Link
              href="/prona"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Shfleto Pronat</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
