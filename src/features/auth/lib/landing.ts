import { ADMIN_PATH, HOME_PATH } from '@/constants/auth';
import { isAdminTarget, sanitizeNextPath } from '../lib/next-path';
import type { CurrentUser } from '../types';

/**
 * The single landing rule: where a signed-in user goes after sign-in.
 * A valid `next` wins, except a non-admin may not land under `/admin`.
 * @param user - The signed-in user
 * @param next - Raw `next` query value, if any
 */
export function getLandingPath(user: CurrentUser, next: string | null | undefined): string {
  const target = sanitizeNextPath(next);
  const isAdmin = user.role === 'admin';
  if (target && (isAdmin || !isAdminTarget(target))) return target;
  return isAdmin ? ADMIN_PATH : HOME_PATH;
}
