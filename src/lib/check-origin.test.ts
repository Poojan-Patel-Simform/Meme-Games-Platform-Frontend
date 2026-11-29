import { describe, expect, it, vi } from 'vitest';
import { assertSameOrigin } from './check-origin';
import { ForbiddenError } from './errors';

vi.mock('@/lib/env', () => ({ env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000' } }));

const buildRequest = (origin?: string): Request =>
  new Request('http://localhost:3000/api/v1/vitals', {
    method: 'POST',
    headers: origin ? { origin } : {},
  });

describe('assertSameOrigin', () => {
  it('accepts the app origin', () => {
    expect(() => assertSameOrigin(buildRequest('http://localhost:3000'))).not.toThrow();
  });

  it('rejects a foreign origin', () => {
    expect(() => assertSameOrigin(buildRequest('https://evil.example'))).toThrow(ForbiddenError);
  });

  it('rejects a missing origin', () => {
    expect(() => assertSameOrigin(buildRequest())).toThrow(ForbiddenError);
  });
});
