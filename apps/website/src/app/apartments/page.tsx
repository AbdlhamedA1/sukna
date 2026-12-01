'use client';

import { useEffect, useState } from 'react';

import { ApartmentCard } from '../../components/apartments/ApartmentCard';
import {
  FilterPanel,
  MobileFilterSheet,
  type CatalogFilters,
} from '../../components/apartments/FilterPanel';
import type { LocationSelection } from '../../components/locations/LocationCascade';
import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { ApartmentListItem } from '../../types/apartments';

interface ListResponse {
  data: {
    apartments: ApartmentListItem[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
}

export default function ApartmentsPage() {
  const { t, num } = useI18n();
  const [filters, setFilters] = useState<CatalogFilters>({ sortBy: 'newest' });
  const [initialLocation, setInitialLocation] = useState<LocationSelection>({});
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ListResponse['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  // The query string is read once on mount; the first fetch waits for it so an
  // unfiltered response can never overwrite a filtered one (hero search / shared links).
  const [urlReady, setUrlReady] = useState(false);

  // The landing search and shared links carry the filters in the query string.
  // Read them once on mount so the catalog opens already filtered.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const num = (key: string) => (params.get(key) ? Number(params.get(key)) : undefined);
    const fromUrl: CatalogFilters = {
      governorateId: params.get('governorateId') ?? undefined,
      cityId: params.get('cityId') ?? undefined,
      areaId: params.get('areaId') ?? undefined,
      minPrice: num('minPrice'),
      maxPrice: num('maxPrice'),
      priceUnit: (params.get('priceUnit') as 'month' | 'bed' | null) ?? undefined,
      rentalType: params.get('rentalType') ?? undefined,
      bedrooms: num('bedrooms'),
      furnishedStatus: params.get('furnishedStatus') ?? undefined,
      sortBy: params.get('sortBy') ?? 'newest',
    };
    if (Object.values(fromUrl).some((v) => v !== undefined && v !== '' && v !== 'newest')) {
      setFilters(fromUrl);
      setInitialLocation({
        governorateId: fromUrl.governorateId,
        cityId: fromUrl.cityId,
        areaId: fromUrl.areaId,
      });
    }
    setUrlReady(true);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, String(value));
    });
    params.set('page', String(page));
    params.set('limit', '12');
    apiFetch<ListResponse>(`/apartments?${params.toString()}`)
      .then((res) => setResult(res.data))
      .catch(() => setResult(null))
      .finally(() => setLoading(false));
  }, [filters, page, urlReady]);

  return (
    <main className="min-h-screen bg-brand-canvas">
      <div className="mx-auto flex w-full max-w-container gap-8 px-4 py-8 sm:px-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="rounded-3xl border border-brand-border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-brand-primary">{t('cat.filters')}</h2>
            <FilterPanel
              filters={filters}
              initialLocation={initialLocation}
              onChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
            />
          </div>
        </aside>

        <section className="flex-1 pb-24 lg:pb-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-brand-primary sm:text-2xl">
              {result ? t(result.pagination.total === 1 ? 'cat.homeCountOne' : 'cat.homeCountMany', { n: num(result.pagination.total) }) : t('cat.homes')}
            </h1>
            <select
              aria-label={t('cat.sort')}
              className="h-11 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-sm font-semibold text-brand-primary shadow-sm outline-none transition focus:border-brand-accent"
              value={filters.sortBy}
              onChange={(e) => {
                setFilters({ ...filters, sortBy: e.target.value });
                setPage(1);
              }}
            >
              <option value="newest">{t('cat.newest')}</option>
              <option value="price_asc">{t('cat.priceAsc')}</option>
              <option value="price_desc">{t('cat.priceDesc')}</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse rounded-3xl bg-brand-primary-soft"
                />
              ))}
            </div>
          ) : result && result.apartments.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {result.apartments.map((apartment) => (
                <ApartmentCard key={apartment._id} apartment={apartment} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-brand-border bg-white p-12 text-center">
              <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden fill="none" stroke="#3C8F86" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <p className="mt-4 font-semibold text-brand-ink">{t('cat.noneTitle')}</p>
              <p className="mt-1 text-sm text-brand-muted">
                {t('cat.noneBody')}
              </p>
            </div>
          )}

          {result && result.pagination.pages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="h-11 cursor-pointer rounded-xl border border-brand-border bg-white px-5 text-sm font-semibold text-brand-primary shadow-sm transition hover:bg-brand-primary-soft disabled:opacity-40"
              >
                {t('cat.prev')}
              </button>
              <span className="text-sm text-brand-muted">
                {t('cat.page', { p: num(page), n: num(result.pagination.pages) })}
              </span>
              <button
                type="button"
                disabled={page >= result.pagination.pages}
                onClick={() => setPage(page + 1)}
                className="h-11 cursor-pointer rounded-xl border border-brand-border bg-white px-5 text-sm font-semibold text-brand-primary shadow-sm transition hover:bg-brand-primary-soft disabled:opacity-40"
              >
                {t('cat.next')}
              </button>
            </div>
          ) : null}
        </section>
      </div>

      <MobileFilterSheet
        filters={filters}
        initialLocation={initialLocation}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
    </main>
  );
}
