'use client';

import Link from 'next/link';

import { useI18n } from '../lib/i18n';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <main className="flex min-h-[70vh] flex-col bg-brand-canvas">
      <div className="mx-auto flex w-full max-w-container flex-1 items-center px-4 py-16 sm:px-8">
        <div className="w-full rounded-3xl border border-brand-border bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('nf.label')}</p>
          <h1 className="mt-3 text-3xl font-extrabold text-brand-primary">{t('nf.title')}</h1>
          <p className="mt-3 text-brand-muted">
            {t('nf.body')}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/apartments"
              className="flex h-12 items-center justify-center rounded-lg bg-brand-accent px-6 font-semibold text-white transition hover:bg-brand-accent-hover"
            >
              {t('ft.browse')}
            </Link>
            <Link
              href="/"
              className="flex h-12 items-center justify-center rounded-lg border border-brand-border px-6 font-semibold text-brand-primary transition hover:bg-brand-primary-soft"
            >
              {t('nf.home')}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
