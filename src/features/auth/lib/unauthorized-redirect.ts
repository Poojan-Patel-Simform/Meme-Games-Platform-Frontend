import type { QueryClient } from '@tanstack/react-query';
import { PUBLIC_PAGES } from '@/constants/auth';
import { UnauthorizedError } from '@/lib/errors';
import { authKeys } from '../query-keys';
import { buildSignInPath } from '../lib/next-path';

let hasRedirected = false;

function isOnPublicPage(): boolean {
  return PUBLIC_PAGES.includes(window.location.pathname);
}

/**
 * Central `401` handling for every query and mutation: forget the cached identity and send the
 * user to sign-in once, remembering the current page. Pages that are already public (for example
 * a wrong password on the sign-in form) are left alone.
 * @param error - The failure reported by the query cache
 * @param queryClient - The client whose cached identity to clear
 */
export function handleUnauthorized(error: unknown, queryClient: QueryClient): void {
  if (!(error instanceof UnauthorizedError) || hasRedirected || isOnPublicPage()) return;
  hasRedirected = true;
  queryClient.setQueryData(authKeys.me(), null);
  const { pathname, search } = window.location;
  window.location.assign(buildSignInPath(`${pathname}${search}`));
}
