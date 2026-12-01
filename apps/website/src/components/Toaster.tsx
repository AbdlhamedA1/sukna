'use client';

import { useEffect, useRef, useState } from 'react';

import type { Key } from '../lib/dictionary';
import { useI18n } from '../lib/i18n';
import { onToast } from '../lib/toast';

/** Bottom-centre confirmation toast, announced to screen readers. */
export function Toaster() {
  const { t } = useI18n();
  const [msg, setMsg] = useState<{ key: Key; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(
    () =>
      onToast((key) => {
        setMsg({ key, id: Date.now() });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMsg(null), 2600);
      }),
    [],
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4"
    >
      {msg ? (
        <div
          key={msg.id}
          className="toast-in flex items-center gap-2.5 rounded-full bg-[#0B2540] px-5 py-3 text-sm font-semibold text-white shadow-xl ring-1 ring-white/15"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#e11d48" />
          </svg>
          {t(msg.key)}
        </div>
      ) : null}
    </div>
  );
}
