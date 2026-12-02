'use client';

import { useEffect, useMemo, useState } from 'react';

import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';

export interface LocationNode {
  id: string;
  nameAr: string;
  nameEn: string;
  type: 'governorate' | 'city' | 'area';
  children: LocationNode[];
}

export interface LocationSelection {
  governorateId?: string;
  cityId?: string;
  areaId?: string;
}

interface LocationCascadeProps {
  onChange: (selection: LocationSelection) => void;
  className?: string;
  initial?: LocationSelection;
  /** When given, the selects are controlled by this value (so Clear / reopening stay in sync). */
  value?: LocationSelection;
}

const selectClass =
  'h-12 w-full rounded-lg border border-brand-border bg-white px-3 text-brand-ink outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 disabled:opacity-50';

/**
 * Cascaded Governorate -> City -> Area selectors fed by GET /locations/tree.
 * Each tier unlocks once its parent is chosen; changing a parent resets the
 * tiers below it.
 */
export function LocationCascade({ onChange, className, initial, value }: LocationCascadeProps) {
  const { t, pick } = useI18n();
  const [tree, setTree] = useState<LocationNode[]>([]);
  const [govState, setGovernorateId] = useState(initial?.governorateId ?? '');
  const [cityState, setCityId] = useState(initial?.cityId ?? '');
  const [areaState, setAreaId] = useState(initial?.areaId ?? '');
  const governorateId = value ? (value.governorateId ?? '') : govState;
  const cityId = value ? (value.cityId ?? '') : cityState;
  const areaId = value ? (value.areaId ?? '') : areaState;

  useEffect(() => {
    apiFetch<{ data: { tree: LocationNode[] } }>('/locations/tree')
      .then((res) => setTree(res.data.tree))
      .catch(() => setTree([]));
  }, []);

  const cities = useMemo(
    () => tree.find((g) => g.id === governorateId)?.children ?? [],
    [tree, governorateId],
  );
  const areas = useMemo(
    () => cities.find((c) => c.id === cityId)?.children ?? [],
    [cities, cityId],
  );

  return (
    <div className={`grid grid-cols-1 gap-3 sm:grid-cols-3 ${className ?? ''}`}>
      <select
        aria-label={t('loc.gov')}
        className={selectClass}
        value={governorateId}
        onChange={(e) => {
          setGovernorateId(e.target.value);
          setCityId('');
          setAreaId('');
          onChange({ governorateId: e.target.value || undefined, cityId: undefined, areaId: undefined });
        }}
      >
        <option value="">{t('loc.gov')}</option>
        {tree.map((g) => (
          <option key={g.id} value={g.id}>
            {pick(g.nameEn, g.nameAr)}
          </option>
        ))}
      </select>

      <select
        aria-label={t('loc.city')}
        className={selectClass}
        value={cityId}
        disabled={!governorateId}
        onChange={(e) => {
          setCityId(e.target.value);
          setAreaId('');
          onChange({ governorateId: governorateId || undefined, cityId: e.target.value || undefined, areaId: undefined });
        }}
      >
        <option value="">{t('loc.city')}</option>
        {cities.map((c) => (
          <option key={c.id} value={c.id}>
            {pick(c.nameEn, c.nameAr)}
          </option>
        ))}
      </select>

      <select
        aria-label={t('loc.area')}
        className={selectClass}
        value={areaId}
        disabled={!cityId || areas.length === 0}
        onChange={(e) => {
          setAreaId(e.target.value);
          onChange({ governorateId: governorateId || undefined, cityId: cityId || undefined, areaId: e.target.value || undefined });
        }}
      >
        <option value="">{t('loc.area')}</option>
        {areas.map((a) => (
          <option key={a.id} value={a.id}>
            {pick(a.nameEn, a.nameAr)}
          </option>
        ))}
      </select>
    </div>
  );
}
