'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MessageSquare,
  X,
  Send,
  Minimize2,
  Maximize2,
  Headphones,
  User,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import type { Lang } from '@/lib/i18n/translations';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  escalated?: boolean;
}

/**
 * Safely renders basic inline markdown (**bold** and [label](url)) inside chat bubbles
 * so users can click directly to properties (/prona/...) and platform pages (/publiko, /harta, etc.).
 */
function renderRichChatText(text: string): React.ReactNode {
  const tokenRegex = /(\*\*\[[^\]]+\]\([^)]+\)\*\*|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    // Bold link: **[label](url)**
    const boldLinkMatch = part.match(/^\*\*\[([^\]]+)\]\(([^)]+)\)\*\*$/);
    if (boldLinkMatch) {
      const [, label, href] = boldLinkMatch;
      const isInternal = href.startsWith('/');
      return isInternal ? (
        <Link
          key={idx}
          href={href}
          className="font-bold text-emerald-700 dark:text-emerald-400 underline hover:text-emerald-600"
        >
          {label}
        </Link>
      ) : (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-emerald-700 dark:text-emerald-400 underline hover:text-emerald-600"
        >
          {label}
        </a>
      );
    }

    // Standard link: [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isInternal = href.startsWith('/');
      return isInternal ? (
        <Link
          key={idx}
          href={href}
          className="font-semibold text-emerald-700 dark:text-emerald-400 underline hover:text-emerald-600"
        >
          {label}
        </Link>
      ) : (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-emerald-700 dark:text-emerald-400 underline hover:text-emerald-600"
        >
          {label}
        </a>
      );
    }

    // Bold text: **text**
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-bold">
          {boldMatch[1]}
        </strong>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const QUICK_QUESTIONS: Record<Lang, string[]> = {
  sq: [
    'Gjej banesë në Prishtinë nën 80,000 €',
    'A është publikimi falas dhe pa afat skadimi?',
    'Si të publikoj një pronë me hartë?',
    'Si funksionon kalkulatori i kredisë?',
    'Si ta menaxhoj ose fshij pronën time?',
  ],
  en: [
    'Find apartment in Prishtina under €80,000',
    'Is publishing free with no expiration?',
    'How do I publish a property with map?',
    'How do I register as an Agency?',
    'How do I manage or delete my listing?',
  ],
  de: [
    'Wohnung in Prishtina unter 80.000 € finden',
    'Ist das Inserieren kostenlos und unbefristet?',
    'Wie veröffentliche ich eine Immobilie mit Karte?',
    'Wie registriere ich eine Agentur?',
    'Wie verwalte oder lösche ich mein Inserat?',
  ],
};

function getWelcomeContent(lang: Lang): string {
  if (lang === 'en') {
    return (
      'Hello! Welcome to **PronaX Support**. How can we help you today?\n' +
      '• Search real properties across all 38 Kosovo municipalities\n' +
      '• 100% free publishing (0 €), no expiration & map placement\n' +
      '• Account, agencies, managing listings & other questions'
    );
  }
  if (lang === 'de') {
    return (
      'Hallo! Willkommen beim **PronaX Support**. Wie können wir helfen?\n' +
      '• Immobilien in allen 38 Gemeinden des Kosovo suchen\n' +
      '• 100% kostenlos inserieren (0 €), ohne Ablaufdatum & mit Karte\n' +
      '• Konto, Agenturen, Inserate verwalten & weitere Fragen'
    );
  }
  return (
    'Përshëndetje! Mirë se vini te **Mbështetja PronaX**. ' +
    'Mund t\'ju ndihmojmë shpejt për:\n' +
    '• Kërkimin e pronave reale në 38 komunat e Kosovës\n' +
    '• Publikimin 100% falas (0 €), pa afat skadimi dhe vendosjen në hartë\n' +
    '• Llogarinë, agjencitë, menaxhimin e shpalljeve dhe pyetjet e tjera\n\n' +
    'Si mund t\'ju ndihmojmë sot?'
  );
}

function AICustomerChatbotInner() {
  const { lang, setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: getWelcomeContent('sq'),
      timestamp: 'Tani',
    },
  ]);

  // Sync welcome bubble when site language changes before user starts chatting
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome'
          ? {
              ...m,
              content: getWelcomeContent(lang),
              timestamp: lang === 'en' ? 'Now' : lang === 'de' ? 'Jetzt' : 'Tani',
            }
          : m
      )
    );
  }, [lang]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const historyPayload = [...messages, userMessage]
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'customer_support',
          message: text,
          messages: historyPayload,
          conversationId: conversationId || undefined,
          language: lang === 'en' ? 'en' : lang === 'de' ? 'de' : 'sq',
        }),
      });

      const data = await res.json();

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      const botMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content:
          data.content ||
          (lang === 'de'
            ? 'Entschuldigung, die Anfrage konnte nicht verarbeitet werden.'
            : lang === 'en'
            ? 'Sorry, could not process request.'
            : 'Më falni, nuk arrita të përgjigjem. Provoni përsëri.'),
        timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
        escalated: data.escalated,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            lang === 'de'
              ? 'Verbindungsfehler. Bitte versuchen Sie es erneut oder schreiben Sie an pronaxestate@outlook.com.'
              : lang === 'en'
              ? 'Connection error. Please try again or contact pronaxestate@outlook.com.'
              : 'Ndodhi një gabim lidhjeje. Ju lutem provoni përsëri ose na kontaktoni në pronaxestate@outlook.com.',
          timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const pathname = usePathname();
  const hideOnFormRoutes =
    pathname?.startsWith('/kycu') ||
    pathname?.startsWith('/regjistrohu') ||
    pathname?.startsWith('/fjalekalimi-harruar') ||
    pathname?.startsWith('/pagesa');

  if (hideOnFormRoutes) {
    return null;
  }

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 font-sans print:hidden max-w-[calc(100vw-1.5rem)]">
      {/* Floating Trigger Button kur paneli është i mbyllur */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Hap bisedën me Mbështetjen PronaX"
          className="group relative flex items-center gap-2 sm:gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-[#0B192C] hover:bg-[#11243E] text-white rounded-full shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-500/30 hover:border-emerald-500"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0B192C]" />
          </div>
          <span className="text-sm font-semibold pr-1">Ndihma PronaX</span>
          <span className="hidden sm:inline-block text-xs bg-emerald-600/80 text-white font-medium px-2 py-0.5 rounded-full">
            Online
          </span>
        </button>
      )}

      {/* Dritarja e Mbështetjes */}
      {isOpen && (
        <div
          className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 overflow-hidden ${
            isMinimized
              ? 'w-80 h-14'
              : 'w-[92vw] sm:w-[400px] h-[550px] max-h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="bg-[#0B192C] text-white px-4 py-3 flex items-center justify-between select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center">
                <Headphones className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Mbështetja PronaX</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="Online" />
                </div>
                <p className="text-[11px] text-slate-300">Shërbimi ndaj Klientit • Kosovë</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setLang(lang === 'sq' ? 'en' : lang === 'en' ? 'de' : 'sq')}
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors mr-1"
                title="Ndërro gjuhën (SQ/EN/DE)"
              >
                {lang.toUpperCase()}
              </button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                aria-label={isMinimized ? 'Zgjero' : 'Minimizo'}
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Mbyll"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Trupi i bisedës (shfaqet kur nuk është i minimizuar) */}
          {!isMinimized && (
            <>
              {/* Zona e mesazheve */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50 dark:bg-slate-950/40 text-sm">
                {messages.map((msg) => {
                  const isBot = msg.role === 'assistant';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isBot ? 'items-start' : 'items-end justify-end'}`}
                    >
                      {isBot && (
                        <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 flex items-center justify-center shrink-0 mt-0.5">
                          <Headphones className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        </div>
                      )}

                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl ${
                          isBot
                            ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/60 shadow-sm rounded-tl-sm'
                            : 'bg-emerald-600 text-white rounded-br-sm shadow'
                        }`}
                      >
                        <div className="whitespace-pre-line leading-relaxed text-[13px]">
                          {renderRichChatText(msg.content)}
                        </div>

                        {msg.escalated && (
                          <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>Eskaluar tek administrata (pronaxestate@outlook.com)</span>
                          </div>
                        )}

                        <div
                          className={`text-[10px] mt-1 text-right ${
                            isBot ? 'text-slate-400' : 'text-emerald-100'
                          }`}
                        >
                          {msg.timestamp}
                        </div>
                      </div>

                      {!isBot && (
                        <div className="w-7 h-7 rounded-full bg-[#0B192C] flex items-center justify-center shrink-0 mb-0.5 text-white">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
                    <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                    <span>Duke kontrolluar...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Sugjerime pyetjesh të shpejta */}
              {messages.length <= 2 && (
                <div className="px-3 py-2 bg-slate-100/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex gap-1.5 overflow-x-auto scrollbar-none">
                  {QUICK_QUESTIONS[lang].map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      className="whitespace-nowrap text-[11px] bg-white dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-600 px-2.5 py-1 rounded-full transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Input fusha */}
              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      lang === 'de'
                        ? 'Schreiben Sie Ihre Frage hier...'
                        : lang === 'en'
                        ? 'Type your question here...'
                        : 'Shkruani pyetjen tuaj këtu...'
                    }
                    maxLength={1000}
                    disabled={isLoading}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl transition-all active:scale-95 shrink-0"
                    aria-label="Dërgo"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    Lidhje e sigurt • PronaX
                  </span>
                  <span>Publikimi: 100% Falas • Pa Afat Skadimi</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function AICustomerChatbot() {
  return (
    <Suspense fallback={null}>
      <AICustomerChatbotInner />
    </Suspense>
  );
}
