'use client';

import { useEffect, useState } from 'react';

import { PackageCard, type Pkg } from '../../components/packages/PackageCard';
import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';

export default function PackagesPage() {
  const { t } = useI18n();
  const [pkgs, setPkgs] = useState<Pkg[] | null>(null);

  useEffect(() => {
    apiFetch<{ data: { packages: Pkg[] } }>('/monetization/packages')
      .then((r) => setPkgs(r.data.packages))
      .catch(() => setPkgs([]));
  }, []);

  return (
    <main className="min-h-screen bg-brand-canvas pb-20">
      <div className="mx-auto w-full max-w-container px-4 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('pk.label')}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-primary sm:text-4xl">{t('pk.title')}</h1>
          <p className="mt-3 leading-relaxed text-brand-muted">{t('pk.pageSub')}</p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {pkgs === null && [0, 1, 2, 3].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-brand-primary-soft" />)}
          {pkgs?.length === 0 && (
            <div className="col-span-full rounded-3xl border border-dashed border-brand-border bg-white p-10 text-center">
              <p className="font-semibold text-brand-ink">{t('pk.soonTitle')}</p>
              <p className="mt-1 text-sm text-brand-muted">{t('pk.soonBody')}</p>
            </div>
          )}
          {pkgs?.map((p) => (
            <PackageCard key={p._id} pkg={p} large />
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-brand-muted">{t('pk.note')}</p>
      </div>
    </main>
  );
}
