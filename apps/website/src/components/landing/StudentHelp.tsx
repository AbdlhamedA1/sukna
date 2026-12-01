'use client';

import { whatsappLink } from '../../lib/contact';
import { useI18n } from '../../lib/i18n';

import { Reveal } from './Reveal';

/** Call to action for students who need housing but cannot use the website. Separate from the owner packages. */
export function StudentHelp() {
  const { t } = useI18n();
  return (
    <section id="students" className="bg-white pb-16 sm:pb-24">
      <div className="mx-auto w-full max-w-container px-4 sm:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-brand-teal/30 bg-brand-teal-soft p-8 sm:flex-row sm:items-center sm:p-12">
            <div className="max-w-xl">
              <p className="text-sm font-bold uppercase tracking-widest text-brand-teal">{t('stu.label')}</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-primary sm:text-3xl">{t('stu.title')}</h2>
              <p className="mt-3 text-lg text-brand-muted">{t('stu.body')}</p>
            </div>
            <a
              href={whatsappLink(t('stu.wa'))}
              target="_blank"
              rel="noreferrer"
              className="flex h-14 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:opacity-90"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5l-.3.5c-.2.2-.4.4-.2.8.2.4.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.4.2.6.1.8-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.2.5.3.6.4 0 .1 0 .6-.2 1.1Z" />
              </svg>
              {t('stu.cta')}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
