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

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');
    if (password !== confirmPassword) {
      setError(t('auth.mismatch'));
      return;
    }
    setLoading(true);
    try {
      const reg = await apiFetch<{ data?: { verified?: boolean } }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.get('fullName'),
          email: form.get('email'),
          password,
          confirmPassword,
        }),
      });
      if (reg.data?.verified) {
        const login = await apiFetch<{ data: { user: SessionUser } }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: form.get('email'), password }),
        });
        setSessionUser(login.data.user);
        router.push('/');
        router.refresh();
        return;
      }
      router.push(`/verify-email?email=${encodeURIComponent(String(form.get('email')))}`);
    } catch (e) {
      setError(e instanceof Error && !e.message.startsWith('API request failed') ? e.message : t('auth.regFail'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title={t('auth.createTitle')}
      subtitle={t('auth.createSub')}
      footer={
        <>
          {t('auth.haveAccount')}{' '}
          <Link href="/login" className="font-semibold text-brand-accent hover:underline">
            {t('det.login')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField label={t('auth.fullName')} name="fullName" autoComplete="name" required />
        <FormField label={t('auth.email')} name="email" type="email" autoComplete="email" required />
        <FormField
          label={t('auth.password')}
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
        <FormField
          label={t('auth.confirmPassword')}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <SubmitButton loading={loading}>{t('auth.createBtn')}</SubmitButton>
      </form>
    </AuthCard>
  );
}
