import { NextResponse } from 'next/server';

export const API_URL = process.env.API_URL ?? 'http://localhost:4000/api/v1';
export const ACCESS = 'mod_access';
export const REFRESH = 'mod_refresh';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

const cookie = { httpOnly: true, sameSite: 'strict' as const, secure: process.env.NODE_ENV === 'production', path: '/' };

export function setTokens(res: NextResponse, t: Tokens) {
  res.cookies.set(ACCESS, t.accessToken, { ...cookie, maxAge: t.expiresIn - 30 });
  res.cookies.set(REFRESH, t.refreshToken, { ...cookie, maxAge: 7 * 24 * 60 * 60 });
}

export function clearTokens(res: NextResponse) {
  res.cookies.set(ACCESS, '', { ...cookie, maxAge: 0 });
  res.cookies.set(REFRESH, '', { ...cookie, maxAge: 0 });
}

export const apiDown = () =>
  NextResponse.json({ error: { message: 'Cannot reach the API. Is the backend running?' } }, { status: 502 });

/**
 * A refresh token works only once, and a page fires several requests together,
 * so requests holding the same token share one refresh call.
 */
const inFlight = new Map<string, Promise<Tokens | null>>();

export function refresh(refreshToken: string): Promise<Tokens | null> {
  let pending = inFlight.get(refreshToken);
  if (!pending) {
    pending = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    }).then((r) => (r.ok ? (r.json() as Promise<Tokens>) : null));
    inFlight.set(refreshToken, pending);
    const forget = () => setTimeout(() => inFlight.delete(refreshToken), 10_000);
    pending.then(forget, () => inFlight.delete(refreshToken));
  }
  return pending;
}
