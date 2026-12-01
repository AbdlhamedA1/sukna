'use client';

import Link from 'next/link';

import type { ApartmentListItem } from '../../types/apartments';

import { distanceMeters, useLandmarks } from '../../lib/geo';
import { useI18n } from '../../lib/i18n';
import { FavoriteButton } from './FavoriteButton';

export function ApartmentCard({ apartment }: { apartment: ApartmentListItem }) {
  const { t, num, dist, pick, lang } = useI18n();
  const landmarks = useLandmarks();
  const here = apartment.buildingId.location;
  const nearest = here
    ? landmarks
        .map((l) => ({ name: l.name, m: distanceMeters(here, l) }))
        .sort((a, b) => a.m - b.m)[0]
    : undefined;
  const title = pick(apartment.title, apartment.titleAr);
  const buildingName = pick(apartment.buildingId.name, apartment.buildingId.nameAr);
  const street = pick(apartment.buildingId.streetAddress, apartment.buildingId.streetAddressAr);
  // Only show what the listing actually states; missing values are hidden, never guessed.
  const specs = [
    apartment.bedrooms ? t('card.bed', { n: num(apartment.bedrooms) }) : '',
    apartment.bathrooms ? t('card.bath', { n: num(apartment.bathrooms) }) : '',
    apartment.floor !== null && apartment.floor !== undefined
      ? t('card.floor', { n: num(apartment.floor) })
      : apartment.floorNote ?? '',
    apartment.furnishedStatus ? t(`fs.${apartment.furnishedStatus}`) : '',
  ].filter(Boolean);
  return (
    <Link
      href={`/apartments/${apartment._id}`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-surface">
        {/* Plain img keeps the template dependency-free; images are admin-curated Cloudinary URLs. */}
        <img
          src={apartment.images[0]}
          alt={title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
          decoding="async"
          width={400}
          height={300}
        />
        <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-primary backdrop-blur-sm">
          {t(`rt.${apartment.rentalType}`)}
        </span>
        <FavoriteButton apartmentId={apartment._id} className="absolute end-3 top-3" />
        {apartment.isFeatured ? (
          <span className="absolute bottom-3 start-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-brand-primary shadow-sm">
            {t('card.featured')}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <p className="text-xl font-extrabold text-brand-primary">
          {lang === 'ar' ? `${num(apartment.rentalPrice)} ${t('cur')}` : `${t('cur')} ${num(apartment.rentalPrice)}`}
          <span className="text-sm font-normal text-brand-muted"> {apartment.priceUnit === 'bed' ? t('card.perBed') : apartment.priceUnit === 'term' ? t('card.perTerm') : t('card.perMonth')}</span>
        </p>
        <h3 className="line-clamp-1 font-bold text-brand-ink">{title}</h3>
        <p className="line-clamp-1 text-sm text-brand-muted">
          {buildingName} &middot; {street}
        </p>
        {nearest && nearest.m <= 8000 ? (
          <p className="mt-0.5 w-fit rounded-full bg-brand-primary-soft px-2.5 py-1 text-xs font-semibold text-brand-primary">
            {t('card.from', { d: dist(nearest.m), name: nearest.name })}
          </p>
        ) : null}
        <div className="mt-auto flex min-h-[2.25rem] flex-wrap items-center gap-x-2 gap-y-1 border-t border-brand-border/60 pt-3 text-xs text-brand-muted">
          {specs.map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden className="h-1 w-1 rounded-full bg-brand-border" /> : null}
              {s}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
