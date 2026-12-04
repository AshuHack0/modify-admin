import { NextRequest, NextResponse } from 'next/server';
import { ACCESS, API_URL, REFRESH, Tokens, apiDown, clearTokens, refresh, setTokens } from '@/lib/server';

/** /api/admin/me → API /auth/me; /api/admin/<path> → API /admin/<path>, with the Bearer token added. */
async function handle(req: NextRequest, { params }: { params: { path: string[] } }) {
  if (params.path.some((p) => !/^[\w.-]+$/.test(p) || p === '.' || p === '..')) {
    return NextResponse.json({ error: { message: 'Not found.' } }, { status: 404 });
  }
  const path = params.path.join('/');
  const url = `${API_URL}/${path === 'me' ? 'auth/me' : `admin/${path}`}${req.nextUrl.search}`;
  const body = req.method === 'GET' ? undefined : await req.text();

  const call = (token: string) =>
    fetch(url, {
      method: req.method,
      headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body,
      cache: 'no-store',
    });

  try {
    let access = req.cookies.get(ACCESS)?.value;
    let renewed: Tokens | null = null;
    let upstream = access ? await call(access) : null;

    if (!upstream || upstream.status === 401) {
      const token = req.cookies.get(REFRESH)?.value;
      renewed = token ? await refresh(token) : null;
      if (!renewed) {
        const res = NextResponse.json({ error: { message: 'Sign in required.' } }, { status: 401 });
        clearTokens(res);
        return res;
      }
      access = renewed.accessToken;
      upstream = await call(access);
    }

    const headers = new Headers({ 'cache-control': 'no-store' });
    for (const name of ['content-type', 'content-disposition']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    const res = new NextResponse(upstream.status === 204 ? null : upstream.body, { status: upstream.status, headers });
    if (renewed) setTokens(res, renewed);
    return res;
  } catch {
    return apiDown();
  }
}

export { handle as GET, handle as POST, handle as PATCH };
