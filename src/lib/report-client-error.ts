const CLIENT_ERRORS_ENDPOINT = '/api/v1/client-errors';

type ClientErrorReport = { error: Error & { digest?: string } };

/**
 * Sends an unexpected client-side error to the server log via a beacon.
 * Never throws; reporting must not cause a second failure.
 */
export function reportClientError({ error }: ClientErrorReport): void {
  const body = JSON.stringify({
    message: error.message.slice(0, 2000),
    digest: error.digest,
    path: window.location.pathname,
  });
  navigator.sendBeacon(CLIENT_ERRORS_ENDPOINT, body);
}
