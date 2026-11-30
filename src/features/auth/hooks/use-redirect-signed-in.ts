'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useCurrentUser } from '../hooks/use-current-user';
import { getLandingPath } from '../lib/landing';

/** Sends a signed-in user away from an auth page, using the shared landing rule. */
export function useRedirectSignedIn(next: string | null): void {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  useEffect(() => {
    if (user) router.replace(getLandingPath(user, next));
  }, [user, next, router]);
}
