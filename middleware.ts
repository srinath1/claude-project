import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

const PROTECTED = ['/dashboard', '/notes'];
const AUTH_ONLY = ['/authenticate'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = getSessionCookie(request);

  if (session && AUTH_ONLY.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (!session && PROTECTED.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/authenticate', request.url));
  }

  const response = NextResponse.next();
  // Prevent the browser and Next.js router cache from storing protected pages
  // so that removing the session cookie always triggers a fresh middleware check.
  if (PROTECTED.some((p) => pathname.startsWith(p))) {
    response.headers.set('Cache-Control', 'no-store');
  }
  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/notes/:path*',
    '/authenticate/:path*',
    '/authenticate',
  ],
};
