'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/report-client-error';

type GlobalErrorProps = { error: Error & { digest?: string }; reset: () => void };

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    reportClientError({ error });
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div role="alert" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2>Something went wrong</h2>
          <p>Please try again. {error.digest ? `Reference: ${error.digest}` : null}</p>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
