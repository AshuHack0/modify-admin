import { NextRequest, NextResponse } from 'next/server';
import { API_URL, REFRESH, apiDown, clearTokens, setTokens } from '@/lib/server';

export async function POST(req: NextRequest, { params }: { params: { action: string } }) {
  if (params.action === 'login') {
    const upstream = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: await req.text(),
      cache: 'no-store',
    }).catch(() => null);
    if (!upstream) return apiDown();
    const body = await upstream.json();
    if (!upstream.ok) return NextResponse.json(body, { status: upstream.status });
    const res = NextResponse.json({ user: body.user });
    setTokens(res, body);
    return res;
  }

  if (params.action === 'logout') {
    const refreshToken = req.cookies.get(REFRESH)?.value;
    if (refreshToken) {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      }).catch(() => null);
    }
    const res = NextResponse.json({ ok: true });
    clearTokens(res);
    return res;
  }

  return NextResponse.json({ error: { message: 'Not found.' } }, { status: 404 });
}
