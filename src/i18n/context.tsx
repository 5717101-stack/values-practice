import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { Translations } from './types';
import { en } from './en';
import { he } from './he';

interface I18nContextValue {
  t: Translations;
  toggleLang: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getSavedLang(): 'en' | 'he' {
  try {
    return (localStorage.getItem('vp-lang') as 'en' | 'he') || 'en';
  } catch {
    return 'en';
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<'en' | 'he'>(getSavedLang);
  const t = lang === 'he' ? he : en;

  useEffect(() => {
    document.documentElement.lang = t.lang;
    document.documentElement.dir = t.dir;
    localStorage.setItem('vp-lang', lang);
  }, [lang, t]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'he' : 'en'));
  }, []);

  return <I18nContext.Provider value={{ t, toggleLang }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
