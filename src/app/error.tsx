'use client';

import { useEffect } from 'react';
import { ErrorView } from '@/components/shared/error-view';
import { reportClientError } from '@/lib/report-client-error';

type ErrorProps = { error: Error & { digest?: string }; reset: () => void };

export default function RootError({ error, reset }: ErrorProps) {
  useEffect(() => {
    reportClientError({ error });
  }, [error]);

  return <ErrorView reference={error.digest} onRetry={reset} />;
}
