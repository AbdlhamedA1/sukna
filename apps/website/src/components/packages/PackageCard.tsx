'use client';

import { useI18n } from '../../lib/i18n';

import { OrderPackageButton } from './OrderPackageButton';

export interface Pkg {
  _id: string;
  nameEn: string;
  nameAr?: string;
  price: number;
  durationDays?: number | null;
  benefits: string[];
  benefitsAr?: string[];
  isFeatured: boolean;
}

/** One advertising package. Name and benefits come from the database (English and Arabic). */
export function PackageCard({ pkg, large = false }: { pkg: Pkg; large?: boolean }) {
  const { t, num, pick, lang } = useI18n();
  const benefits = lang === 'ar' && pkg.benefitsAr && pkg.benefitsAr.length > 0 ? pkg.benefitsAr : pkg.benefits;
  return (
    <div
      className={`flex h-full flex-col rounded-3xl border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${pkg.isFeatured ? 'border-brand-accent ring-2 ring-brand-accent/30' : 'border-brand-border'}`}
    >
      {pkg.isFeatured && (
        <span className="mb-3 w-fit rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-brand-primary">{t('pk.popular')}</span>
      )}
      <h3 className={`font-bold text-brand-primary ${large ? 'text-xl' : 'text-lg'}`}>{pick(pkg.nameEn, pkg.nameAr)}</h3>
      <p className={`mt-2 font-extrabold text-brand-accent ${large ? 'text-3xl' : 'text-2xl'}`}>
        {lang === 'ar' ? `${num(pkg.price)} ${t('cur')}` : `${t('cur')} ${num(pkg.price)}`}
      </p>
      <ul className="mt-4 flex-1 space-y-2 text-sm text-brand-ink">
        {benefits.map((b) => (
          <li key={b} className="flex items-start gap-2">
            <span aria-hidden className="mt-0.5 font-bold text-brand-teal">&#10003;</span>
            {b}
          </li>
        ))}
      </ul>
      <OrderPackageButton
        pkg={pkg}
        className={`mt-6 flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#25D366] font-semibold text-white transition hover:opacity-90 ${large ? 'h-12' : 'h-11'}`}
      />
    </div>
  );
}
