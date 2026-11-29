import { NextResponse, type NextRequest } from 'next/server';
import { REQUEST_ID_HEADER } from '@/constants/api';

/** Attaches a request ID to every request and response. Redirects only; not a security boundary. */
export function proxy(request: NextRequest): NextResponse {
  const requestId = request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set(REQUEST_ID_HEADER, requestId);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
