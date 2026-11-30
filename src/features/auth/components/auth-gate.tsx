'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { ErrorView } from '@/components/shared/error-view';
import { PageSkeleton } from '@/components/shared/page-skeleton';
import { useCurrentUser } from '../hooks/use-current-user';
import { buildSignInPath } from '../lib/next-path';

/**
 * Shows a skeleton until identity is known and sends the signed-out to sign-in.
 * UX only: the backend enforces access (ADR-0003).
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  useEffect(() => {
    if (user !== null) return;
    router.replace(buildSignInPath(`${window.location.pathname}${window.location.search}`));
  }, [user, router]);

  if (isError) return <ErrorView onRetry={() => refetch()} />;
  if (isPending || !user) return <PageSkeleton />;
  return children;
}
