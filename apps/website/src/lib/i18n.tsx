'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { AR, EN, type Key, type Lang } from './dictionary';

export type Theme = 'light' | 'dark';
export type { Key, Lang };

const YEAR = 60 * 60 * 24 * 365;

interface I18nValue {
  lang: Lang;
  theme: Theme;
  dir: 'rtl' | 'ltr';
  t: (key: Key | (string & {}), vars?: Record<string, string | number>) => string;
  /** Locale-aware number: Arabic-Indic digits in Arabic. */
  num: (n: number) => string;
  /** Distance in metres -> "350 m" / "١٫٢ كم". */
  dist: (m: number) => string;
  /** Pick the Arabic field when the language is Arabic and it exists; otherwise the English/original field. */
  pick: (en: string | undefined | null, ar?: string | null) => string;
  setLang: (l: Lang) => void;
  toggleTheme: () => void;
}

const Ctx = createContext<I18nValue | null>(null);

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
}

export function I18nProvider({
  initialLang,
  initialTheme,
  children,
}: {
  initialLang: Lang;
  initialTheme: Theme;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = dir;
    el.classList.toggle('dark', theme === 'dark');
    el.style.colorScheme = theme;
  }, [lang, dir, theme]);

  const setLang = useCallback((l: Lang) => {
    setCookie('sukna_lang', l);
    setLangState(l);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((cur) => {
      const next: Theme = cur === 'dark' ? 'light' : 'dark';
      setCookie('sukna_theme', next);
      return next;
    });
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dict = lang === 'ar' ? AR : EN;
    const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
    const num = (n: number) => n.toLocaleString(locale);
    const t: I18nValue['t'] = (key, vars) => {
      let s: string = dict[key as Key] ?? EN[key as Key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
      return s;
    };
    return {
      lang,
      theme,
      dir,
      t,
      num,
      dist: (m) =>
        m < 1000
          ? `${num(m)} ${t('unit.m')}`
          : `${(m / 1000).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${t('unit.km')}`,
      pick: (en, ar) => (lang === 'ar' && ar && ar.trim() ? ar : (en ?? '')),
      setLang,
      toggleTheme,
    };
  }, [lang, theme, dir, setLang, toggleTheme]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n must be used inside I18nProvider');
  return v;
}
