'use client';

import { useI18n } from '../../lib/i18n';
import { Reveal } from './Reveal';

export function HowItWorks() {
  const { t, num } = useI18n();
  const STEPS = ([1, 2, 3] as const).map((i) => [`0${i}`, t(`how.${i}t`), t(`how.${i}d`)]);
  return (
    <section className="bg-brand-canvas py-16 sm:py-24">
      <div className="mx-auto w-full max-w-container px-4 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('how.label')}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-primary sm:text-4xl">{t('how.title')}</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 90}>
              <div className="h-full rounded-3xl border border-brand-border bg-gradient-to-b from-white to-brand-canvas p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <span className="text-5xl font-extrabold text-brand-teal/30">{num(Number(n))}</span>
                <h3 className="mt-4 text-xl font-bold text-brand-primary">{t}</h3>
                <p className="mt-2 leading-relaxed text-brand-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
