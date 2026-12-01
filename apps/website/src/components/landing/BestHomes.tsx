'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { ApartmentListItem } from '../../types/apartments';
import { ApartmentCard } from '../apartments/ApartmentCard';
import { Reveal } from './Reveal';

/** Newly registered homes plus homes whose owner took the Silver package or above. */
export function BestHomes() {
  const { t } = useI18n();
  const [items, setItems] = useState<ApartmentListItem[] | null>(null);

  useEffect(() => {
    apiFetch<{ data: { apartments: ApartmentListItem[] } }>('/apartments/best')
      .then((res) => setItems(res.data.apartments))
      .catch(() => setItems([]));
  }, []);

  if (items !== null && items.length === 0) return null;

  return (
    <section id="best" className="bg-brand-canvas py-16 sm:py-24">
      <div className="mx-auto w-full max-w-container px-4 sm:px-8">
        <Reveal>
          <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('home.bestLabel')}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-primary sm:text-4xl">{t('home.best')}</h2>
          <p className="mt-2 text-brand-muted">{t('home.bestSub')}</p>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items === null &&
            [0, 1, 2].map((i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-3xl bg-brand-primary-soft" />
            ))}
          {items?.map((a, i) => (
            <Reveal key={a._id} delay={i * 60}><ApartmentCard apartment={a} /></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
