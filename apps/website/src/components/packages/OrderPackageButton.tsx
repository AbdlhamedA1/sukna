'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { apiFetch } from '../../lib/api';
import { whatsappLink } from '../../lib/contact';
import { useI18n } from '../../lib/i18n';

export interface OrderablePackage {
  _id: string;
  nameEn: string;
  nameAr?: string;
}

const fieldClass =
  'h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30';

/**
 * "Order on WhatsApp" button + order modal. Records a pending order in the
 * dashboard first, then opens the WhatsApp chat. The WhatsApp conversation is
 * the fallback channel: it opens even if recording the order fails.
 *
 * The modal is rendered through a portal on document.body so it is laid out
 * against the viewport: the card it is triggered from lifts on hover, and a
 * transformed ancestor would otherwise become the containing block for a
 * position:fixed panel.
 */
export function OrderPackageButton({ pkg, className }: { pkg: OrderablePackage; className?: string }) {
  const { t, pick } = useI18n();
  const pkgName = pick(pkg.nameEn, pkg.nameAr);
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    const ownerName = String(form.get('ownerName') ?? '').trim();
    const ownerPhone = String(form.get('ownerPhone') ?? '').trim();
    const propertyNote = String(form.get('propertyNote') ?? '').trim();
    if (ownerName.length < 2 || ownerPhone.length < 8) {
      setFormError(t('pk.needInfo'));
      return;
    }
    setFormError('');
    setSending(true);
    try {
      await apiFetch('/monetization/orders/public', {
        method: 'POST',
        body: JSON.stringify({
          packageId: pkg._id,
          ownerName,
          ownerPhone,
          propertyNote: propertyNote || undefined,
        }),
      });
    } catch {
      // Never block the WhatsApp conversation.
    } finally {
      setSending(false);
      window.open(
        whatsappLink(t('pk.waText', { name: pkgName, owner: ownerName })),
        '_blank',
        'noopener',
      );
      setOpen(false);
    }
  }

  const modal = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button aria-label={t('pk.close')} className="absolute inset-0 cursor-pointer bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-2xl sm:p-7">
        <h2 className="text-xl font-bold text-brand-primary">{t('pk.orderTitle', { name: pkgName })}</h2>
        <p className="mt-1 text-sm text-brand-muted">
          {t('pk.orderDesc')}
        </p>
        <form onSubmit={submitOrder} className="mt-5 flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="ownerName" className="mb-1 block text-sm font-semibold text-brand-ink">
              {t('pk.yourName')}
            </label>
            <input id="ownerName" name="ownerName" className={fieldClass} autoComplete="name" required />
          </div>
          <div>
            <label htmlFor="ownerPhone" className="mb-1 block text-sm font-semibold text-brand-ink">
              {t('pk.waNumber')}
            </label>
            <input id="ownerPhone" name="ownerPhone" className={fieldClass} autoComplete="tel" inputMode="tel" placeholder="01xxxxxxxxx" dir="ltr" required />
          </div>
          <div>
            <label htmlFor="propertyNote" className="mb-1 block text-sm font-semibold text-brand-ink">
              {t('pk.property')} <span className="font-normal text-brand-muted">{t('pk.optional')}</span>
            </label>
            <input id="propertyNote" name="propertyNote" className={fieldClass} placeholder={t('pk.propertyPh')} />
          </div>
          {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
          <button
            type="submit"
            disabled={sending}
            className="flex h-12 cursor-pointer items-center justify-center rounded-xl bg-[#25D366] font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {sending ? t('pk.sending') : t('pk.submit')}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFormError('');
          setOpen(true);
        }}
        className={
          className ??
          'mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#25D366] font-semibold text-white transition hover:opacity-90'
        }
      >
        {t('pk.order')}
      </button>

      {open ? createPortal(modal, document.body) : null}
    </>
  );
}
