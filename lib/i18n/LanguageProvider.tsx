'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Lang, TRANSLATIONS, TranslationKey } from './translations';

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const STORAGE_KEY = 'pronax-lang';

function getFallback(key: TranslationKey): string {
  return TRANSLATIONS.sq[key] || key;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'sq',
  setLang: () => {},
  t: getFallback,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('sq');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'sq' || stored === 'en' || stored === 'de') {
        setLangState(stored);
        document.documentElement.lang = stored;
      }
    } catch {}
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {}
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.sq[key] || key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
