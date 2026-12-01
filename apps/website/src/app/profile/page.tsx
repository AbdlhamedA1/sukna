'use client';

import { useEffect, useState } from 'react';

import { FormField } from '../../components/auth/FormField';
import { SubmitButton } from '../../components/auth/SubmitButton';
import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { logoutAndGoHome, useSession } from '../../lib/session';

export default function ProfilePage() {
  const user = useSession();
  const { t } = useI18n();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user === null) window.location.href = '/login';
  }, [user]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    if (form.get('newPassword') !== form.get('confirmNewPassword')) {
      setError(t('prof.mismatch'));
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: form.get('currentPassword'),
          newPassword: form.get('newPassword'),
          confirmNewPassword: form.get('confirmNewPassword'),
        }),
      });
      window.location.href = '/login';
    } catch (err) {
      setError(
        err instanceof Error && !err.message.startsWith('API request failed')
          ? err.message
          : t('prof.fail'),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-brand-canvas">
      <div className="mx-auto grid w-full max-w-container gap-6 px-4 py-10 sm:px-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-extrabold text-brand-primary">{t('prof.title')}</h1>
          {user ? (
            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="text-brand-muted">{t('prof.name')}</dt>
                <dd className="mt-0.5 font-semibold text-brand-ink">{user.fullName}</dd>
              </div>
              <div>
                <dt className="text-brand-muted">{t('prof.email')}</dt>
                <dd className="mt-0.5 font-semibold text-brand-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="text-brand-muted">{t('prof.status')}</dt>
                <dd className="mt-0.5">
                  <span className="rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
                    {user.isVerified ? t('prof.verified') : t('prof.notVerified')}
                  </span>
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-6 h-32 animate-pulse rounded-lg bg-brand-surface" />
          )}
          <button
            type="button"
            onClick={logoutAndGoHome}
            className="mt-8 h-11 rounded-lg border border-brand-border px-5 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary-soft"
          >
            {t('nav.logout')}
          </button>
        </section>

        <section className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-brand-primary">{t('prof.changeTitle')}</h2>
          <p className="mt-1 text-sm text-brand-muted">
            {t('prof.changeSub')}
          </p>
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <FormField label={t('prof.current')} name="currentPassword" type="password" autoComplete="current-password" required />
            <FormField label={t('auth.newPassword')} name="newPassword" type="password" autoComplete="new-password" required />
            <FormField label={t('auth.confirmNew')} name="confirmNewPassword" type="password" autoComplete="new-password" required />
            <p className="text-xs text-brand-muted">
              {t('prof.rules')}
            </p>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <SubmitButton loading={loading}>{t('prof.update')}</SubmitButton>
          </form>
          <a href="/forgot-password" className="mt-4 inline-block text-sm font-medium text-brand-primary hover:underline">
            {t('prof.forgotCurrent')}
          </a>
        </section>
      </div>
    </main>
  );
}
