'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { PackageCard, type Pkg } from '../packages/PackageCard';

import { Reveal } from './Reveal';

export function PackagesTeaser() {
  const { t, dir } = useI18n();
  const [pkgs, setPkgs] = useState<Pkg[] | null>(null);
  useEffect(() => {
    apiFetch<{ data: { packages: Pkg[] } }>('/monetization/packages')
      .then((r) => setPkgs(r.data.packages))
      .catch(() => setPkgs([]));
  }, []);
  if (pkgs && pkgs.length === 0) return null;

  return (
    <section id="packages" className="bg-brand-canvas py-16 sm:py-24">
      <div className="mx-auto w-full max-w-container px-4 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('pk.label')}</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-primary sm:text-4xl">{t('pk.title')}</h2>
            <p className="mt-2 text-brand-muted">{t('pk.sub')}</p>
          </div>
          <a href="/packages" className="rounded-full border border-brand-border bg-white px-5 py-2 text-sm font-semibold text-brand-primary shadow-sm transition hover:shadow-md">
            {t('pk.seeAll')} {dir === 'rtl' ? '\u2190' : '\u2192'}
          </a>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {pkgs === null && [0, 1, 2, 3].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-brand-primary-soft" />)}
          {pkgs?.map((p, i) => (
            <Reveal key={p._id} delay={i * 70}>
              <PackageCard pkg={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
