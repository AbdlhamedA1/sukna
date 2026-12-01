import { App as AntApp, ConfigProvider, theme as antdTheme } from 'antd';
import arEG from 'antd/locale/ar_EG';
import enUS from 'antd/locale/en_US';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

type Theme = 'light' | 'dark';
type Lang = 'ar' | 'en';

interface Prefs {
  theme: Theme;
  lang: Lang;
  toggleTheme: () => void;
  toggleLang: () => void;
}

const PrefsCtx = createContext<Prefs>({ theme: 'light', lang: 'en', toggleTheme() {}, toggleLang() {} });

export const usePrefsContext = () => useContext(PrefsCtx);
export const usePrefs = () => useContext(PrefsCtx);

function read<T extends string>(key: string, allowed: T[], fallback: T): T {
  const v = localStorage.getItem(key) as T | null;
  return v && allowed.includes(v) ? v : fallback;
}

/** Brand tokens for Ant Design, with persisted dark/light theme and Arabic (RTL) / English. */
export function AppProviders({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<Theme>(() => read('sukna_theme', ['light', 'dark'], 'light'));
  const [lang, setLang] = useState<Lang>(() => read('sukna_lang', ['ar', 'en'], 'ar'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('sukna_theme', theme);
    localStorage.setItem('sukna_lang', lang);
  }, [theme, lang]);

  const prefs = useMemo<Prefs>(
    () => ({
      theme,
      lang,
      toggleTheme: () => setTheme((x) => (x === 'dark' ? 'light' : 'dark')),
      toggleLang: () => setLang((x) => (x === 'ar' ? 'en' : 'ar')),
    }),
    [theme, lang],
  );
  const dark = theme === 'dark';

  return (
    <PrefsCtx.Provider value={prefs}>
      <ConfigProvider
        direction={lang === 'ar' ? 'rtl' : 'ltr'}
        locale={lang === 'ar' ? arEG : enUS}
        theme={{
          algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: dark ? '#2A7A71' : '#0B2540',
            colorInfo: dark ? '#63C7B5' : '#2A7A71',
            colorSuccess: dark ? '#3E9A6B' : '#226E43',
            colorWarning: dark ? '#D99B3D' : '#C77700',
            colorError: dark ? '#D9636B' : '#B92525',
            ...(dark
              ? {
                  colorBgLayout: '#08182B',
                  colorBgContainer: '#0F2540',
                  colorBgElevated: '#14304C',
                  colorBorder: '#1F3B57',
                  colorBorderSecondary: '#1A324B',
                  colorTextBase: '#E3EDF6',
                }
              : {
                  colorTextBase: '#122A3F',
                  colorBgLayout: '#F4F7FA',
                  colorBgContainer: '#FFFFFF',
                  colorBorder: '#DDE5EC',
                  colorBorderSecondary: '#E7EDF3',
                }),
            fontFamily:
              lang === 'ar'
                ? "Cairo, Inter, system-ui, sans-serif"
                : "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            borderRadius: 8,
          },
        }}
      >
        <AntApp>{children}</AntApp>
      </ConfigProvider>
    </PrefsCtx.Provider>
  );
}
