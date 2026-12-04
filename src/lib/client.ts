'use client';

import { useCallback, useEffect, useState } from 'react';

export type Role = 'admin' | 'staff';
export interface User { id: string; email: string; name: string; role: Role }

export const ENQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost', 'spam'] as const;
export const PUBLISH_STATUSES = ['draft', 'published', 'archived'] as const;

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export async function api<T>(path: string, init?: { method?: 'POST' | 'PATCH'; body?: unknown }): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    method: init?.method ?? 'GET',
    headers: init?.body ? { 'content-type': 'application/json' } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
  if (res.status === 401) {
    window.location.assign('/login');
    return new Promise<T>(() => {});
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message ?? data?.message ?? `Request failed (${res.status}).`);
  return data as T;
}

/** Loads one resource; `reload` fetches it again, `set` replaces it with a server answer. */
export function useApi<T>(path: string) {
  const [data, set] = useState<T>();
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let stale = false;
    setError('');
    api<T>(path).then(
      (d) => !stale && set(d),
      (e: Error) => !stale && setError(e.message),
    );
    return () => { stale = true; };
  }, [path, version]);
  return { data, set, error, reload: useCallback(() => setVersion((v) => v + 1), []) };
}
