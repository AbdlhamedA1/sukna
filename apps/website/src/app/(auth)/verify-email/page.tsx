'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { AuthCard } from '../../../components/auth/AuthCard';
import { OtpInput } from '../../../components/auth/OtpInput';
import { SubmitButton } from '../../../components/auth/SubmitButton';
import { apiFetch } from '../../../lib/api';
import { useI18n } from '../../../lib/i18n';

function VerifyEmailForm() {
  const router = useRouter();
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Email verification is optional. A direct visit has no account to verify.
  useEffect(() => {
    if (!email) router.replace('/login');
  }, [email, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      });
      router.push('/login');
    } catch {
      setError(t('auth.badCode'));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError('');
    setNotice('');
    try {
      await apiFetch('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setNotice(t('auth.newCode'));
    } catch {
      setError(t('auth.resendFail'));
    }
  }

  return (
    <AuthCard
      title={t('auth.verifyTitle')}
      subtitle={
        email
          ? t('auth.sentTo', { email })
          : t('auth.sentToGeneric')
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <OtpInput onChange={setCode} disabled={loading} />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {notice ? <p className="text-sm text-green-700">{notice}</p> : null}
        <SubmitButton loading={loading}>{t('auth.verifyBtn')}</SubmitButton>
        <button
          type="button"
          onClick={resend}
          className="text-sm font-medium text-brand-primary hover:underline"
        >
          {t('auth.resend')}
        </button>
      </form>
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailForm />
    </Suspense>
  );
}
