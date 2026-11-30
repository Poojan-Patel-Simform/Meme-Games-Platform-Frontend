'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { PageSkeleton } from '@/components/shared/page-skeleton';
import { NEXT_PARAM } from '@/constants/auth';
import { useCurrentUser } from '../hooks/use-current-user';
import { getLandingPath } from '../lib/landing';
import { buildSignInPath } from '../lib/next-path';

/** `/auth/continue`: applies the landing rule once identity is known. */
export function ContinueRedirect() {
  const router = useRouter();
  const next = useSearchParams().get(NEXT_PARAM);
  const { data: user, isPending } = useCurrentUser();

  useEffect(() => {
    if (isPending) return;
    router.replace(user ? getLandingPath(user, next) : buildSignInPath(next));
  }, [isPending, user, next, router]);

  return <PageSkeleton />;
}
