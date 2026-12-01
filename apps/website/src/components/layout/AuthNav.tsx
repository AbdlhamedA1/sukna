'use client';

import { useI18n } from '../../lib/i18n';
import { logoutAndGoHome, useSession } from '../../lib/session';

const link =
  'inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary-soft sm:px-4';
const iconBtn =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-bold text-brand-primary transition hover:bg-brand-primary-soft';

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

/** Language and theme switches. Both choices are remembered in cookies. */
export function Preferences() {
  const { t, lang, setLang, theme, toggleTheme } = useI18n();
  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        aria-label={`${t('nav.langLabel')}: ${t('nav.langTarget')}`}
        title={t('nav.langTarget')}
        className={iconBtn}
      >
        {lang === 'ar' ? 'EN' : 'ع'}
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark')}
        title={theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark')}
        className={iconBtn}
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
    </div>
  );
}

export function AuthNav() {
  const user = useSession();
  const { t } = useI18n();
  const favoritesLink = (
    <a href="/saved" className={link} aria-label={t('nav.favorites')}>
      <HeartIcon />
      <span className="hidden min-[420px]:inline">{t('nav.favorites')}</span>
    </a>
  );
  if (user === undefined) return <nav className="h-9 w-32" aria-hidden />;
  if (user) {
    return (
      <nav className="flex items-center gap-0.5 sm:gap-2">
        <Preferences />
        <a href="/packages" className={`${link} hidden min-[480px]:inline-flex`}>
          {t('nav.packages')}
        </a>
        {favoritesLink}
        <a href="/profile" className={`${link} hidden sm:inline-flex`}>
          {user.fullName.split(' ')[0]}
        </a>
        <button
          type="button"
          onClick={logoutAndGoHome}
          className="rounded-lg bg-brand-primary px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90 sm:px-4"
        >
          {t('nav.logout')}
        </button>
      </nav>
    );
  }
  return (
    <nav className="flex items-center gap-0.5 sm:gap-2">
      <Preferences />
      <a href="/packages" className={`${link} hidden min-[480px]:inline-flex`}>
        {t('nav.packages')}
      </a>
      {favoritesLink}
      <a href="/login" className={link}>
        {t('nav.login')}
      </a>
      <a
        href="/register"
        className="rounded-lg bg-brand-primary px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90 sm:px-4"
      >
        {t('nav.signup')}
      </a>
    </nav>
  );
}
