'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { useI18n } from '../../lib/i18n';
import { logoutAndGoHome, useSession } from '../../lib/session';
import { Logo } from '../Logo';

/* Icons are inline so the header keeps its zero-dependency footprint. */
const svg = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" {...svg}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" {...svg}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...svg}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}

function HomesIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...svg}>
      <path d="M4 21V6l8-3 8 3v15" />
      <path d="M9 21v-5h6v5M8 9h2M14 9h2M8 12.5h2M14 12.5h2" />
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...svg}>
      <path d="M12 3l9 4.5v9L12 21l-9-4.5v-9L12 3z" />
      <path d="M3 7.5l9 4.5 9-4.5M12 12v9" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...svg}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...svg}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

const row =
  'flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold text-brand-charcoal transition hover:bg-brand-primary-soft';

function DrawerLink({
  href,
  label,
  icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <a href={href} onClick={onClick} className={row}>
      <span className="text-brand-primary">{icon}</span>
      <span>{label}</span>
    </a>
  );
}

/** Mobile-only header bar: a hamburger that opens the site navigation in a
 * drawer, plus the visitor's own name once they are signed in. Desktop keeps
 * the full inline navigation in AuthNav. */
export function MobileNav() {
  const user = useSession();
  const { t, lang, setLang, theme, toggleTheme } = useI18n();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const firstName = user ? user.fullName.trim().split(/\s+/)[0] : '';

  const drawer = (
    <div className="sm:hidden">
      <button
        type="button"
        aria-label={t('nav.closeMenu')}
        onClick={close}
        className="fixed inset-x-0 bottom-0 top-14 z-40 cursor-default bg-black/45"
      />
      <div className="fixed bottom-0 start-0 top-14 z-50 flex w-[86%] max-w-[330px] flex-col bg-brand-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-brand-border px-4 py-3">
          <p className="text-base font-bold text-brand-primary">{t('nav.menu')}</p>
          <button
            type="button"
            onClick={close}
            aria-label={t('nav.closeMenu')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-primary transition hover:bg-brand-primary-soft"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          <DrawerLink href="/" label={t('nav.home')} icon={<HomeIcon />} onClick={close} />
          <DrawerLink href="/apartments" label={t('nav.homes')} icon={<HomesIcon />} onClick={close} />
          <DrawerLink href="/packages" label={t('nav.packages')} icon={<PackageIcon />} onClick={close} />
          <DrawerLink href="/saved" label={t('nav.favorites')} icon={<HeartIcon />} onClick={close} />
          {user ? (
            <DrawerLink href="/profile" label={t('nav.account')} icon={<UserIcon />} onClick={close} />
          ) : null}
        </nav>

        <div className="border-t border-brand-border px-4 py-1">
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[15px] font-semibold text-brand-charcoal">{t('nav.language')}</span>
            <div className="flex rounded-lg bg-brand-primary-soft p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('ar')}
                aria-pressed={lang === 'ar'}
                className={`rounded-md px-3 py-1.5 transition ${
                  lang === 'ar' ? 'bg-brand-primary text-white' : 'text-brand-primary'
                }`}
              >
                ع
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`rounded-md px-3 py-1.5 transition ${
                  lang === 'en' ? 'bg-brand-primary text-white' : 'text-brand-primary'
                }`}
              >
                EN
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[15px] font-semibold text-brand-charcoal">{t('nav.theme')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark')}
              onClick={toggleTheme}
              className={`relative h-6 w-11 rounded-full transition ${
                theme === 'dark' ? 'bg-brand-accent' : 'bg-brand-border'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  theme === 'dark' ? 'start-[22px]' : 'start-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="border-t border-brand-border px-4 py-4">
          {user ? (
            <button
              type="button"
              onClick={logoutAndGoHome}
              className="w-full rounded-xl bg-brand-primary px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              {t('nav.logout')}
            </button>
          ) : (
            <div className="space-y-2">
              <a
                href="/login"
                onClick={close}
                className="block w-full rounded-xl bg-brand-primary px-4 py-3 text-center text-sm font-bold text-white transition hover:opacity-90"
              >
                {t('nav.login')}
              </a>
              <a
                href="/register"
                onClick={close}
                className="block w-full rounded-xl border border-brand-border px-4 py-3 text-center text-sm font-bold text-brand-primary transition hover:bg-brand-primary-soft"
              >
                {t('nav.signup')}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex w-full items-center justify-between gap-2 sm:hidden">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t('nav.openMenu')}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-primary transition hover:bg-brand-primary-soft"
          >
            <MenuIcon />
          </button>
          <Logo className="h-8" />
        </div>

        {user === undefined ? (
          <span className="h-9 w-24" aria-hidden />
        ) : user ? (
          <a
            href="/profile"
            className="flex items-center gap-2 rounded-lg px-1 py-1 transition hover:bg-brand-primary-soft"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary-soft text-sm font-bold text-brand-primary">
              {firstName.slice(0, 1)}
            </span>
            <span className="max-w-[100px] truncate text-[13px] font-semibold text-brand-primary">
              {t('nav.greeting', { name: firstName })}
            </span>
          </a>
        ) : (
          <a href="/login" className="rounded-lg px-2 py-2 text-[13px] font-semibold text-brand-primary">
            {t('nav.login')}
          </a>
        )}
      </div>

      {mounted && open ? createPortal(drawer, document.body) : null}
    </>
  );
}
