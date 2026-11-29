import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { NotFoundError } from './errors';
import { errorResponse } from './route-response';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));

const request = new Request('http://localhost:3000/api/v1/x', {
  headers: { 'x-request-id': 'req-1' },
});

describe('errorResponse', () => {
  it('returns the AppError status and request id', async () => {
    const response = errorResponse(new NotFoundError('Meme'), request);
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      error: { code: 'NOT_FOUND', requestId: 'req-1' },
    });
  });

  it('returns 400 for invalid bodies', () => {
    const parseError = z.string().safeParse(1).error;
    expect(errorResponse(parseError, request).status).toBe(400);
  });

  it('hides details of unexpected errors', async () => {
    const response = errorResponse(new Error('db password leaked'), request);
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('leaked');
  });
});
