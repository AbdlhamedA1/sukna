'use client';

import { Image } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AreaInfo } from '../../../components/apartments/AreaInfo';
import { FavoriteButton } from '../../../components/apartments/FavoriteButton';
import { apiFetch } from '../../../lib/api';
import { useI18n } from '../../../lib/i18n';
import { useSession } from '../../../lib/session';

interface ApartmentDetail {
  _id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  rentalPrice: number;
  priceUnit?: 'month' | 'term' | 'bed';
  depositAmount?: number;
  rentalType: string;
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  floorNote?: string;
  furnishedStatus: string | null;
  nearbyPlaces?: { name: string; nameAr?: string; category: string; distance: string }[];
  images: string[];
  isFeatured?: boolean;
  buildingId: {
    _id: string;
    name: string;
    nameAr?: string;
    streetAddress: string;
    streetAddressAr?: string;
    googleMapsUrl: string;
    location?: { lat: number; lng: number };
  };
}

interface ContactInfo {
  ownerName: string;
  displayPhone: string;
  whatsAppLink: string;
}

/** Prefer exact coordinates from the Google Maps link (@lat,lng or ?q=lat,lng); fall back to the address. */
function mapEmbedQuery(url: string, fallback: string): string {
  const m =
    url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ??
    url.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/);
  return m ? `${m[1]},${m[2]}` : fallback;
}

/** Arabic labels for the nearby-place categories stored on listings. */
/** Distances are stored as "≈ 350 m"; show Arabic units in Arabic mode. */
const arDistance = (d: string) => d.replace(/\bkm\b/g, 'كم').replace(/\bm\b/g, 'م');

const CATEGORY_AR: Record<string, string> = {
  Supermarket: 'سوبر ماركت',
  Pharmacy: 'صيدلية',
  Restaurant: 'مطعم',
  Mall: 'مول',
  University: 'جامعة',
  Hospital: 'مستشفى',
  Ambulance: 'إسعاف',
  'Health unit': 'وحدة صحية',
  'Medical center': 'مركز طبي',
};

export default function ApartmentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t, num, pick, lang } = useI18n();
  const [apartment, setApartment] = useState<ApartmentDetail | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [contact, setContact] = useState<ContactInfo | null>(null);
  const [contactError, setContactError] = useState('');
  const [showContact, setShowContact] = useState(false);
  const sessionUser = useSession();
  const signedIn = sessionUser === undefined ? null : Boolean(sessionUser);
  const [loading, setLoading] = useState(true);
  const [buildingImage, setBuildingImage] = useState('');

  useEffect(() => {
    apiFetch<{ data: { apartment: ApartmentDetail } }>(`/apartments/${params.id}`)
      .then((res) => setApartment(res.data.apartment))
      .catch(() => setApartment(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  // One anonymous visit per visitor per day (the server dedupes; nothing personal is stored).
  useEffect(() => {
    apiFetch(`/apartments/${params.id}/view`, { method: 'POST' }).catch(() => undefined);
  }, [params.id]);

  useEffect(() => {
    const id = apartment?.buildingId._id;
    if (!id) return;
    apiFetch<{ data: { building?: { mainImage?: string }; mainImage?: string } }>(
      `/buildings/${id}`,
    )
      .then((r) => setBuildingImage(r.data.building?.mainImage ?? r.data.mainImage ?? ''))
      .catch(() => setBuildingImage(''));
  }, [apartment?.buildingId._id]);

  async function revealContact() {
    setContactError('');
    try {
      const res = await apiFetch<{ data: ContactInfo }>(`/apartments/${params.id}/contact`);
      setContact(res.data);
    } catch {
      setContactError(t('det.loginToSee'));
    }
  }

  const title = apartment ? pick(apartment.title, apartment.titleAr) : '';
  const bName = apartment ? pick(apartment.buildingId.name, apartment.buildingId.nameAr) : '';
  const bStreet = apartment ? pick(apartment.buildingId.streetAddress, apartment.buildingId.streetAddressAr) : '';

  if (loading) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-container px-4 py-10 sm:px-8">
        <div className="aspect-[16/9] animate-pulse rounded-2xl bg-brand-primary-soft" />
      </main>
    );
  }
  if (!apartment) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="font-semibold text-brand-ink">{t('det.gone')}</p>
        <button
          type="button"
          onClick={() => router.push('/apartments')}
          className="font-semibold text-brand-accent hover:underline"
        >
          {t('det.backAll')}
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-brand-surface pb-16">
      <div className="mx-auto w-full max-w-container px-4 py-6 sm:px-8">
        <button
          type="button"
          onClick={() => router.push('/apartments')}
          className="mb-4 text-sm font-semibold text-brand-primary hover:underline"
        >
          <span className="inline-block rtl:rotate-180">&larr;</span> {t('det.back')}
        </button>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start">
          {/* Left half: photos */}
          <div className="overflow-hidden lg:col-start-1 lg:row-start-1 rounded-2xl border border-brand-border bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              aria-label={t('det.openImage')}
              className="group block w-full cursor-pointer overflow-hidden"
            >
              <img
                src={apartment.images[activeImage]}
                alt={title}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03] group-hover:brightness-95"
              />
            </button>
            <div style={{ display: 'none' }}>
              <Image.PreviewGroup
                preview={{
                  visible: previewOpen,
                  current: activeImage,
                  onVisibleChange: setPreviewOpen,
                  onChange: setActiveImage,
                }}
              >
                {apartment.images.map((src, i) => (
                  <Image key={src + i} src={src} alt={title} />
                ))}
              </Image.PreviewGroup>
            </div>
            {apartment.images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto p-3">
                {apartment.images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition hover:opacity-80 ${
                      i === activeImage ? 'border-brand-accent' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right half: details, map, contact */}
          <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="text-2xl font-bold text-brand-accent">
                  {lang === 'ar' ? `${num(apartment.rentalPrice)} ${t('cur')}` : `${t('cur')} ${num(apartment.rentalPrice)}`}
                  <span className="text-base font-normal text-brand-muted">
                    {' '}
                    {apartment.priceUnit === 'bed' ? t('card.perBed') : apartment.priceUnit === 'term' ? t('card.perTerm') : t('card.perMonth')}
                  </span>
                  {apartment.depositAmount ? (
                    <span className="mt-1 block text-sm font-medium text-brand-muted">
                      {t('det.deposit', { n: num(apartment.depositAmount) })}
                    </span>
                  ) : null}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${t('det.shareText', { title, url: typeof window !== 'undefined' ? window.location.href : '' })}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 cursor-pointer items-center rounded-full border border-brand-border px-4 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary-soft"
                  >
                    {t('det.share')}
                  </a>
                  <FavoriteButton
                    apartmentId={apartment._id}
                    className="border border-brand-border"
                  />
                </div>
              </div>
              <h1 className="mt-1 text-xl font-bold text-brand-primary sm:text-2xl">
                {title}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                {[
                  apartment.bedrooms
                    ? t(apartment.bedrooms === 1 ? 'det.bedroomOne' : 'det.bedroomMany', { n: num(apartment.bedrooms) })
                    : '',
                  apartment.bathrooms
                    ? t(apartment.bathrooms === 1 ? 'det.bathOne' : 'det.bathMany', { n: num(apartment.bathrooms) })
                    : '',
                  apartment.floor !== null && apartment.floor !== undefined
                    ? t('card.floor', { n: num(apartment.floor) })
                    : (apartment.floorNote ?? ''),
                  apartment.furnishedStatus ? t(`fs.${apartment.furnishedStatus}`) : '',
                  t(`rt.${apartment.rentalType}`),
                ]
                  .filter(Boolean)
                  .map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-brand-primary-soft px-3 py-1 font-medium capitalize text-brand-primary"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <p className="mt-5 whitespace-pre-line leading-relaxed text-brand-ink">
                {pick(apartment.description, apartment.descriptionAr)}
              </p>
            </section>

            <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm">
              <div className="p-5 pb-3">
                <h2 className="font-bold text-brand-primary">{t('det.location')}</h2>
                <p className="text-sm text-brand-muted">{bStreet}</p>
              </div>
              <iframe
                title={t('det.mapTitle', { title })}
                loading="eager"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(apartment.buildingId.location ? `${apartment.buildingId.location.lat},${apartment.buildingId.location.lng}` : mapEmbedQuery(apartment.buildingId.googleMapsUrl, `${apartment.buildingId.name} ${apartment.buildingId.streetAddress}`))}&z=16&output=embed`}
                className="map-embed h-64 w-full border-0 sm:h-72"
              />
              <a
                href={apartment.buildingId.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-12 cursor-pointer items-center justify-center bg-brand-primary font-semibold text-white transition hover:opacity-90"
              >
                {t('det.openMaps')}
              </a>
            </div>

            <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
              <h2 className="font-bold text-brand-primary">{t('det.contact')}</h2>
              {contact ? (
                <div className="mt-3 flex flex-col gap-2">
                  <p className="text-brand-ink">{contact.ownerName}</p>
                  <p className="text-lg font-bold tracking-wide text-brand-primary" dir="ltr">
                    {contact.displayPhone}
                  </p>
                  <a
                    href={contact.whatsAppLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex h-12 items-center justify-center rounded-lg bg-[#25D366] font-semibold text-white transition hover:opacity-90"
                  >
                    {t('det.chatWa')}
                  </a>
                </div>
              ) : (
                <>
                  <p className="mt-1 text-sm text-brand-muted">
                    {signedIn === false ? t('det.loginToSee') : t('det.reveal')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowContact(true);
                      void revealContact();
                    }}
                    className="mt-3 flex h-12 w-full items-center justify-center rounded-lg bg-brand-accent font-semibold text-white transition hover:bg-brand-accent-hover"
                  >
                    {t('det.showContact')}
                  </button>
                  {showContact && contactError ? (
                    <p className="mt-2 text-sm text-red-600">
                      {contactError}{' '}
                      <a href="/login" className="font-semibold underline">
                        {t('det.login')}
                      </a>
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-2">
            <div className="flex items-center gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
              {buildingImage ? (
                <img
                  src={buildingImage}
                  alt={bName}
                  loading="lazy"
                  decoding="async"
                  className="h-24 w-32 shrink-0 rounded-xl object-cover sm:h-28 sm:w-40"
                />
              ) : null}
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-teal">
                  {t('det.building')}
                </p>
                <h2 className="mt-1 truncate text-lg font-bold text-brand-primary">
                  {bName}
                </h2>
                <p className="text-sm text-brand-muted">{bStreet}</p>
              </div>
            </div>
            {apartment.nearbyPlaces && apartment.nearbyPlaces.length > 0 ? (
              <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                <h2 className="font-bold text-brand-primary">{t('det.nearby')}</h2>
                <ul className="mt-3 divide-y divide-brand-border/60">
                  {apartment.nearbyPlaces.map((p) => (
                    <li key={p.name} className="flex items-start justify-between gap-3 py-2 text-sm">
                      <span className="text-brand-ink">
                        {pick(p.name, p.nameAr)}
                        {p.category ? (
                          <span className="text-brand-muted"> &middot; {lang === 'ar' ? (CATEGORY_AR[p.category] ?? p.category) : p.category}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 font-semibold text-brand-primary">{lang === 'ar' ? arDistance(p.distance) : p.distance}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-brand-muted">
                  {t('det.nearbyNote')}
                </p>
              </section>
            ) : null}
            <AreaInfo buildingId={apartment.buildingId._id} />
          </div>
        </div>
      </div>
    </main>
  );
}
