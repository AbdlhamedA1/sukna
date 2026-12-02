'use client';

import { Slider } from 'antd';
import { useEffect, useState } from 'react';

import { apiFetch } from '../../lib/api';

import { useI18n } from '../../lib/i18n';
import { LocationCascade, type LocationSelection } from '../locations/LocationCascade';

export interface CatalogFilters {
  governorateId?: string;
  cityId?: string;
  areaId?: string;
  minPrice?: number;
  maxPrice?: number;
  priceUnit?: 'month' | 'bed';
  rentalType?: string;
  bedrooms?: number;
  furnishedStatus?: string;
  sortBy: string;
}

interface FilterPanelProps {
  filters: CatalogFilters;
  onChange: (next: CatalogFilters) => void;
  initialLocation?: LocationSelection;
}

const inputClass =
  'h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30';

/** Shared filter form used by the desktop sidebar and the mobile bottom sheet. */
type Ranges = Partial<Record<'month' | 'bed', { min: number; max: number; count: number }>>;

/**
 * Dual-handle rent slider. Bounds come from the real lowest/highest price currently listed,
 * separately for whole-place and per-bed listings so the two are never mixed on one axis.
 */
function PriceSlider({
  filters,
  set,
}: {
  filters: CatalogFilters;
  set: (patch: Partial<CatalogFilters>) => void;
}) {
  const { t, num } = useI18n();
  const [ranges, setRanges] = useState<Ranges | null>(null);
  useEffect(() => {
    apiFetch<{ data: { ranges: Ranges } }>('/apartments/price-range')
      .then((r) => setRanges(r.data.ranges))
      .catch(() => setRanges(null));
  }, []);

  const basis: 'month' | 'bed' = filters.priceUnit ?? (ranges?.month ? 'month' : 'bed');
  const range = ranges?.[basis];
  const [drag, setDrag] = useState<[number, number] | null>(null);
  useEffect(() => setDrag(null), [basis, filters.minPrice, filters.maxPrice]);
  if (!ranges || !range) return null;

  const { min, max } = range;
  const both = Boolean(ranges.month && ranges.bed);
  const step = max - min > 2000 ? 100 : max - min > 400 ? 50 : 10;
  const lo = Math.max(min, filters.minPrice ?? min);
  const hi = Math.min(max, filters.maxPrice ?? max);
  const value: [number, number] = drag ?? [lo, hi];

  const commit = ([a, b]: [number, number]) => {
    const full = a <= min && b >= max;
    set({
      minPrice: full || a <= min ? undefined : a,
      maxPrice: full || b >= max ? undefined : b,
      priceUnit: both || filters.priceUnit ? basis : undefined,
    });
  };
  const chooseBasis = (b: 'month' | 'bed') =>
    set({ priceUnit: b, minPrice: undefined, maxPrice: undefined });

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-brand-ink">
        {t(basis === 'bed' ? 'cat.rentBed' : 'cat.rentWhole')}
      </p>
      {both ? (
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-brand-primary-soft p-1 text-sm font-semibold">
          {(['month', 'bed'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => chooseBasis(b)}
              className={`h-9 rounded-md transition ${
                basis === b ? 'bg-brand-accent text-white shadow-sm' : 'text-brand-primary'
              }`}
            >
              {t(b === 'bed' ? 'cat.basisBed' : 'cat.basisWhole')}
            </button>
          ))}
        </div>
      ) : null}
      {min < max ? (
        <div className="px-2" dir="ltr">
          <Slider
            range
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(v) => setDrag(v as [number, number])}
            onChangeComplete={(v) => commit(v as [number, number])}
            tooltip={{ formatter: (v) => num(v ?? 0) }}
            aria-label={t('cat.rangeAria')}
          />
        </div>
      ) : null}
      <div dir="ltr" className="flex justify-between text-sm font-semibold text-brand-primary">
        <span>{num(value[0])}</span>
        <span>{num(value[1])}</span>
      </div>
    </div>
  );
}

export function FilterPanel({ filters, onChange, initialLocation }: FilterPanelProps) {
  const { t, num } = useI18n();
  const set = (patch: Partial<CatalogFilters>) => onChange({ ...filters, ...patch });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm font-semibold text-brand-ink">{t('cat.location')}</p>
        <LocationCascade
          initial={initialLocation}
          value={{ governorateId: filters.governorateId, cityId: filters.cityId, areaId: filters.areaId }}
          onChange={(sel) => set(sel)}
          className="grid grid-cols-1 gap-2 sm:grid-cols-1"
        />
      </div>

      <PriceSlider filters={filters} set={set} />

      <div>
        <p className="mb-2 text-sm font-semibold text-brand-ink">{t('cat.rentalType')}</p>
        <select
          aria-label={t('cat.rentalType')}
          className={inputClass}
          value={filters.rentalType ?? ''}
          onChange={(e) => set({ rentalType: e.target.value || undefined })}
        >
          <option value="">{t('cat.any')}</option>
          <option value="entire">{t('rt.entire')}</option>
          <option value="shared">{t('rt.shared')}</option>
          <option value="private_room">{t('rt.private_room')}</option>
        </select>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-brand-ink">{t('cat.bedrooms')}</p>
        <select
          aria-label={t('cat.bedrooms')}
          className={inputClass}
          value={filters.bedrooms ?? ''}
          onChange={(e) => set({ bedrooms: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">{t('cat.any')}</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {num(n)}+
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-brand-ink">{t('cat.furnishing')}</p>
        <select
          aria-label={t('cat.furnishing')}
          className={inputClass}
          value={filters.furnishedStatus ?? ''}
          onChange={(e) => set({ furnishedStatus: e.target.value || undefined })}
        >
          <option value="">{t('cat.any')}</option>
          <option value="furnished">{t('fs.furnished')}</option>
          <option value="semi_furnished">{t('fs.semi_furnished')}</option>
          <option value="unfurnished">{t('fs.unfurnished')}</option>
        </select>
      </div>

      <button
        type="button"
        onClick={() => onChange({ sortBy: 'newest' })}
        className="text-start text-sm font-medium text-brand-primary hover:underline"
      >
        {t('cat.clear')}
      </button>
    </div>
  );
}

/** Mobile: floating filter button + bottom sheet wrapping FilterPanel. */
export function MobileFilterSheet({ filters, onChange, initialLocation }: FilterPanelProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full bg-brand-primary px-6 py-3 font-semibold text-white shadow-lg lg:hidden"
      >
        {t('cat.filters')}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label={t('cat.closeFilters')}
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-brand-border" />
            <FilterPanel filters={filters} onChange={onChange} initialLocation={initialLocation} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-brand-accent font-semibold text-white"
            >
              {t('cat.showResults')}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
