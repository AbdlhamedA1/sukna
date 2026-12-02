'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';

interface Area {
  hasLocation: boolean;
  radiusMeters?: number;
  landmarks: { name: string; nameEn?: string; meters: number; walkMinutes: number }[];
  services: { counts: Record<string, number>; level: 'well_served' | 'some' | 'far' | 'unknown' } | null;
}

const LEVEL_CLS = {
  well_served: 'bg-emerald-100 text-emerald-800',
  some: 'bg-amber-100 text-amber-800',
  far: 'bg-rose-100 text-rose-800',
  unknown: 'bg-gray-100 text-gray-700',
} as const;

const KEYS = ['grocery', 'pharmacy', 'health', 'food', 'money', 'transport'] as const;

export function AreaInfo({ buildingId }: { buildingId: string }) {
  const { t, num, dist, lang } = useI18n();
  const [area, setArea] = useState<Area | null | undefined>(undefined);

  useEffect(() => {
    apiFetch<{ data: Area }>(`/buildings/${buildingId}/area`)
      .then((r) => setArea(r.data))
      .catch(() => setArea(null));
  }, [buildingId]);

  if (area === undefined) {
    return <div className="h-40 animate-pulse rounded-2xl bg-brand-primary-soft" />;
  }
  if (!area || !area.hasLocation || (area.landmarks.length === 0 && !area.services)) return null;

  const lvl = area.services ? { label: t(`area.${area.services.level}`), cls: LEVEL_CLS[area.services.level] } : null;
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-5">
      <h2 className="font-bold text-brand-primary">{t('area.title')}</h2>

      {area.landmarks.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {area.landmarks.map((l) => (
            <li key={`${l.name}-${l.meters}`} className="flex items-start justify-between gap-3">
              <span className="text-brand-ink">{lang === 'ar' ? l.name : l.nameEn || l.name}</span>
              <span className="shrink-0 font-semibold text-brand-primary">
                {dist(l.meters)} <span className="font-normal text-brand-muted">{t('area.walk', { n: num(l.walkMinutes) })}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {area.services && lvl && !(area.services.level === 'unknown' && area.landmarks.length > 0) && (
        <div className="mt-4 border-t border-brand-border pt-4">
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${lvl.cls}`}>{lvl.label}</span>
          {area.services.level === 'unknown' ? null : (
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm text-brand-muted">
            {KEYS.map((k) => (
              <li key={k} className={area.services!.counts[k] ? 'text-brand-ink' : ''}>
                {area.services!.counts[k] ? '\u2713' : '\u2013'} {t(`area.${k}`)}
                {area.services!.counts[k] ? ` (${num(area.services!.counts[k])})` : ''}
              </li>
            ))}
          </ul>
          )}
          <p className="mt-3 text-xs text-brand-muted">
            {t('area.note', { r: num(area.radiusMeters ?? 0) })}
          </p>
        </div>
      )}
    </div>
  );
}
