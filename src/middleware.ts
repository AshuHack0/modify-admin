import { NextRequest, NextResponse } from 'next/server';

/** Convenience redirect only. The API checks the token on every request. */
export function middleware(req: NextRequest) {
  if (!req.cookies.has('mod_refresh')) return NextResponse.redirect(new URL('/login', req.url));
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|login|_next|favicon.ico).*)'] };
