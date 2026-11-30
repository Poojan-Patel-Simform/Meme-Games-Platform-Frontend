import {
  ADMIN_PATH,
  CONTINUE_PATH,
  NEXT_PARAM,
  PUBLIC_PAGES,
  SIGN_IN_PATH,
} from '@/constants/auth';

const PARSE_BASE = 'http://app.invalid';

function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_PATH || pathname.startsWith(`${ADMIN_PATH}/`);
}

function isAuthPath(pathname: string): boolean {
  return (
    PUBLIC_PAGES.includes(pathname) || pathname.startsWith('/auth/') || pathname === CONTINUE_PATH
  );
}

function isSingleSlashRelative(value: string): boolean {
  return value.startsWith('/') && !value.startsWith('//') && !value.includes('\\');
}

/**
 * Accepts a post-sign-in destination only if it is a same-site relative path.
 * @param value - Raw `next` query value
 * @returns The safe path (with query), or `null` when it must be ignored
 */
export function sanitizeNextPath(value: string | null | undefined): string | null {
  if (!value || !isSingleSlashRelative(value)) return null;
  const parsed = new URL(value, PARSE_BASE);
  if (parsed.origin !== PARSE_BASE || isAuthPath(parsed.pathname)) return null;
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

/** Whether a safe path lies inside the admin dashboard. */
export function isAdminTarget(path: string): boolean {
  return isAdminPath(new URL(path, PARSE_BASE).pathname);
}

/**
 * Builds the sign-in URL, remembering where the user was heading.
 * @param next - The path to return to after signing in; ignored when unsafe
 */
export function buildSignInPath(next?: string | null): string {
  const target = sanitizeNextPath(next);
  return target ? `${SIGN_IN_PATH}?${NEXT_PARAM}=${encodeURIComponent(target)}` : SIGN_IN_PATH;
}
