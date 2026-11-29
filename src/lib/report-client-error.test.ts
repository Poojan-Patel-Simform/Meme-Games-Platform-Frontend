import { describe, expect, it, vi } from 'vitest';
import { reportClientError } from './report-client-error';

describe('reportClientError', () => {
  it('beacons the error message and digest', () => {
    const sendBeacon = vi.fn();
    vi.stubGlobal('navigator', { sendBeacon });
    const error = Object.assign(new Error('boom'), { digest: 'abc' });

    reportClientError({ error });

    expect(sendBeacon).toHaveBeenCalledWith(
      '/api/v1/client-errors',
      expect.stringContaining('"digest":"abc"'),
    );
    vi.unstubAllGlobals();
  });
});
