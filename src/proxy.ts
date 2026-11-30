import { NextResponse, type NextRequest } from 'next/server';
import { REQUEST_ID_HEADER } from '@/constants/api';
import {
  PASS_THROUGH_PREFIXES,
  PUBLIC_PAGES,
  SECURE_COOKIE_PREFIX,
  SIGN_IN_PATH,
} from '@/constants/auth';
import { env } from '@/lib/env';

function isOpenPath(pathname: string): boolean {
  return (
    PUBLIC_PAGES.includes(pathname) ||
    PASS_THROUGH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

function hasSessionCookie(request: NextRequest): boolean {
  const name = env.AUTH_SESSION_COOKIE_NAME;
  return request.cookies.has(name) || request.cookies.has(`${SECURE_COOKIE_PREFIX}${name}`);
}

function redirectToSignIn(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const target = new URL(SIGN_IN_PATH, request.url);
  target.searchParams.set('next', `${pathname}${search}`);
  return NextResponse.redirect(target);
}

/** Attaches a request ID to every request and response. Redirects only; not a security boundary. */
export function proxy(request: NextRequest): NextResponse {
  const requestId = request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set(REQUEST_ID_HEADER, requestId);
  const canPass = isOpenPath(request.nextUrl.pathname) || hasSessionCookie(request);
  const response = canPass
    ? NextResponse.next({ request: { headers } })
    : redirectToSignIn(request);
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
