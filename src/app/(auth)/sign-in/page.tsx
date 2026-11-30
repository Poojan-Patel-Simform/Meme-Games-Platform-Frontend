import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/shared/page-skeleton';
import { SignInScreen } from '@/features/auth';

export const metadata: Metadata = { title: 'Sign in' };

export default function SignInPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SignInScreen />
    </Suspense>
  );
}
