import { Suspense } from 'react';
import { PageSkeleton } from '@/components/shared/page-skeleton';
import { ContinueRedirect } from '@/features/auth';

export default function ContinuePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ContinueRedirect />
    </Suspense>
  );
}
