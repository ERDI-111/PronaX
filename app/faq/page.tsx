'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ChevronDown, HelpCircle, Sparkles } from 'lucide-react';

const faqs = [
  {
    q: 'Sa kushton publikimi i një prone në PronaX?',
    a: 'Publikimi i pronave në PronaX është 100% falas për të gjithë (shitës privatë dhe agjenci)! Nuk ka asnjë tarifë, asnjë abonim dhe asnjë kartelë bankare të nevojshme.',
  },
  {
    q: 'A kanë datë skadimi pronat e publikuara?',
    a: 'Jo! Shpalljet e publikuara në PronaX nuk skadojnë. Ato mbeten aktive në kërkim, në ballinë dhe në hartë derisa ju vetë t\'i fshini nga paneli juaj.',
  },
  {
    q: 'A kërkohet kartelë bankare ose abonim?',
    a: 'Jo, absolutisht jo! PronaX është tërësisht falas dhe pa kartelë bankare.',
  },
  {
    q: 'Sa prona mund të publikoj falas?',
    a: 'Mund të publikoni prona pa limit, falas dhe në çdo kohë nga faqja "Publiko Pronën".',
  },
  {
    q: 'A mund ta fsheh adresën time të saktë për arsye privatësie?',
    a: 'Po. Gjatë publikimit mund të zgjidhni të shfaqni vetëm vendndodhjen e përafërt (komunën dhe vendbanimin) pa zbuluar numrin ekzakt të ndërtesës apo hyrjes.',
  },
  {
    q: 'Si mund të raportoj një shpallje mashtruese apo me çmim jo real?',
    a: 'Çdo pronë ka butonin "Raporto pronën". Gjithashtu mund të na shkruani drejtpërdrejt në pronaxestate@outlook.com dhe ekipi ynë i moderimit do ta shqyrtojë rastin brenda pak orësh.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center justify-center gap-1">
            <HelpCircle className="w-4 h-4" />
            Pyetjet e Bëra më Shpesh
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0B192C] tracking-tight">
            Gjithçka që Duhet të Dini mbi PronaX
          </h1>
          <p className="text-sm text-slate-600">
            Gjeni përgjigje të qarta mbi publikimin falas, kërkimin e pronave dhe sigurinë në PronaX.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-[#0B192C] hover:bg-slate-50/60 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/30">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
