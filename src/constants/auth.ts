export const SIGN_IN_PATH = '/sign-in';

/** Prefix browsers require on cookies the backend sets with the `Secure` flag in production. */
export const SECURE_COOKIE_PREFIX = '__Secure-';

/** Pages an anonymous visitor may open. Matched exactly. */
export const PUBLIC_PAGES: readonly string[] = [
  SIGN_IN_PATH,
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/sign-in-error',
];

/** Framework internals and proxied APIs that the route guard never redirects. */
export const PASS_THROUGH_PREFIXES: readonly string[] = ['/_next/', '/api/v1/', '/api/backend/'];

export const HOME_PATH = '/';
export const ADMIN_PATH = '/admin';
export const CONTINUE_PATH = '/auth/continue';
/** Query parameter carrying the page to return to after signing in. */
export const NEXT_PARAM = 'next';
