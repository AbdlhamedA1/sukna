'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from './api';

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
}

/**
 * One shared session for the whole tab. The header, the drawer and any page
 * read the same value, so signing in or out shows up everywhere at once
 * instead of waiting for a reload. `undefined` means "not fetched yet",
 * `null` means "signed out".
 */
let current: SessionUser | null | undefined = undefined;
let inflight: Promise<SessionUser | null> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** Set the session right after a login or signup response, before navigating. */
export function setSessionUser(user: SessionUser | null) {
  current = user;
  emit();
}

/** Ask the server who is signed in. Calls made together share one request. */
export function refreshSession(): Promise<SessionUser | null> {
  if (!inflight) {
    inflight = apiFetch<{ data: { user: SessionUser } }>('/auth/me')
      .then((res) => {
        current = res.data.user;
        return current;
      })
      .catch(() => {
        current = null;
        return current;
      })
      .finally(() => {
        inflight = null;
        emit();
      });
  }
  return inflight;
}

/** undefined = still loading, null = signed out. */
export function useSession(): SessionUser | null | undefined {
  const [user, setUser] = useState<SessionUser | null | undefined>(current);

  useEffect(() => {
    const onChange = () => setUser(current);
    listeners.add(onChange);
    onChange();
    if (current === undefined) void refreshSession();
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return user;
}

export async function logoutAndGoHome() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    setSessionUser(null);
    window.location.href = '/';
  }
}
