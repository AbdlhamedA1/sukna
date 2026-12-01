'use client';

/* eslint-disable @next/next/no-img-element */
import { useI18n } from '../lib/i18n';

export function Logo({
  variant = 'dark',
  art = 'header',
  className = 'h-9 sm:h-11',
}: {
  variant?: 'dark' | 'white';
  /** 'header' art has strengthened strokes so the wordmark stays crisp at small
   * sizes; 'full' is the original artwork for large placements like the hero. */
  art?: 'header' | 'full';
  className?: string;
}) {
  const { t, theme } = useI18n();
  // In dark mode the navy wordmark would vanish, so use the white artwork.
  const white = variant === 'white' || theme === 'dark';
  const src =
    art === 'full'
      ? white
        ? '/logo-h-white.png'
        : '/logo-h.png'
      : white
        ? '/logo-header-white.png'
        : '/logo-header.png';
  return (
    <a href="/" aria-label={t('nav.homeAria')} className="inline-flex shrink-0 cursor-pointer items-center rounded-lg transition hover:opacity-80">
      <img src={src} alt="SUKNA" className={`${className} w-auto`} />
    </a>
  );
}
