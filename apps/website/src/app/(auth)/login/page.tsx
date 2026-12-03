'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { AuthCard } from '../../../components/auth/AuthCard';
import { FormField } from '../../../components/auth/FormField';
import { SubmitButton } from '../../../components/auth/SubmitButton';
import { apiFetch } from '../../../lib/api';
import { useI18n } from '../../../lib/i18n';
import { setSessionUser, type SessionUser } from '../../../lib/session';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const res = await apiFetch<{ data: { user: SessionUser } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
        }),
      });
      setSessionUser(res.data.user);
      router.push('/');
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg && !msg.startsWith('API request failed')
          ? msg
          : t('auth.loginFail'),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title={t('auth.welcome')}
      subtitle={t('auth.welcomeSub')}
      footer={
        <>
          {t('auth.newHere')}{' '}
          <Link href="/register" className="font-semibold text-brand-accent hover:underline">
            {t('auth.create')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField label={t('auth.email')} name="email" type="email" autoComplete="email" required />
        <FormField
          label={t('auth.password')}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <SubmitButton loading={loading}>{t('det.login')}</SubmitButton>
        <Link
          href="/forgot-password"
          className="text-center text-sm font-medium text-brand-primary hover:underline"
        >
          {t('auth.forgot')}
        </Link>
      </form>
    </AuthCard>
  );
}
