'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { AuthCard } from '../../../components/auth/AuthCard';
import { FormField } from '../../../components/auth/FormField';
import { OtpInput } from '../../../components/auth/OtpInput';
import { SubmitButton } from '../../../components/auth/SubmitButton';
import { apiFetch } from '../../../lib/api';
import { useI18n } from '../../../lib/i18n';
import { whatsappLink } from '../../../lib/contact';

type Step = 'code' | 'password';

function ResetPasswordForm() {
  const router = useRouter();
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const [step, setStep] = useState<Step>('code');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCodeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await apiFetch<{ data: { resetToken: string } }>('/auth/verify-reset-code', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      });
      setResetToken(result.data.resetToken);
      setStep('password');
    } catch {
      setError(t('auth.badResetCode'));
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get('newPassword') ?? '');
    const confirmNewPassword = String(form.get('confirmNewPassword') ?? '');
    if (newPassword !== confirmNewPassword) {
      setError(t('auth.mismatch'));
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, resetToken, newPassword, confirmNewPassword }),
      });
      router.push('/login');
    } catch {
      setError(t('auth.resetFail'));
    } finally {
      setLoading(false);
    }
  }

  if (!email) {
    return (
      <AuthCard
        title={t('auth.resetTitle')}
        subtitle={t('auth.resetUnavailable')}
      >
        <p className="text-sm text-brand-muted">
          {t('auth.resetWaBody')}
        </p>
        <a
          href={whatsappLink(t('auth.resetWa'))}
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex h-11 cursor-pointer items-center justify-center rounded-lg bg-[#25D366] font-semibold text-white transition hover:opacity-90"
        >
          {t('auth.waMsg')}
        </a>
        <a href="/login" className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline">
          {t('auth.backLogin')}
        </a>
      </AuthCard>
    );
  }

  if (step === 'password') {
    return (
      <AuthCard title={t('auth.chooseNew')} subtitle={t('auth.resettingFor', { email })}>
        <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4" noValidate>
          <FormField
            label={t('auth.newPassword')}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
          />
          <FormField
            label={t('auth.confirmNew')}
            name="confirmNewPassword"
            type="password"
            autoComplete="new-password"
            required
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <SubmitButton loading={loading}>{t('auth.resetBtn')}</SubmitButton>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t('auth.enterReset')}
      subtitle={t('auth.sentTo', { email })}
    >
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-5" noValidate>
        <OtpInput onChange={setCode} disabled={loading} />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <SubmitButton loading={loading}>{t('auth.continue')}</SubmitButton>
        <p className="text-sm text-brand-muted">
          {t('auth.noCode')}{' '}
          <a
            href={whatsappLink(t('auth.noCodeWa'))}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand-primary underline"
          >
            {t('auth.waMsg')}
          </a>
          .
        </p>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
