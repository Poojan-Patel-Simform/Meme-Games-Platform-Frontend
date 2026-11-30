import { env } from '@/lib/env';
import { ForbiddenError } from '@/lib/errors';

/**
 * CSRF guard for mutating route handlers: rejects requests whose `Origin` is not this app.
 * @param request - Incoming request
 * @throws ForbiddenError when the origin does not match
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get('origin');
  if (origin !== new URL(env.NEXT_PUBLIC_APP_URL).origin) {
    throw new ForbiddenError('Cross-origin request rejected');
  }
}
