import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { server } from '../../tests/setup/server';
import { apiClient } from './api-client';
import { ExternalServiceError, NotFoundError } from './errors';

const memeSchema = z.object({ id: z.string() });

describe('apiClient', () => {
  it('returns validated data', async () => {
    server.use(http.get('*/api/backend/memes/1', () => HttpResponse.json({ id: '1' })));
    await expect(apiClient.get('/memes/1', { schema: memeSchema })).resolves.toEqual({ id: '1' });
  });

  it('maps 404 to NotFoundError', async () => {
    server.use(http.get('*/api/backend/memes/2', () => new HttpResponse(null, { status: 404 })));
    await expect(apiClient.get('/memes/2', { schema: memeSchema })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('retries idempotent requests on 503 then succeeds', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/backend/memes/3', () => {
        calls += 1;
        return calls < 2 ? new HttpResponse(null, { status: 503 }) : HttpResponse.json({ id: '3' });
      }),
    );
    await expect(apiClient.get('/memes/3', { schema: memeSchema })).resolves.toEqual({ id: '3' });
    expect(calls).toBe(2);
  });

  it('does not retry POST requests', async () => {
    let calls = 0;
    server.use(
      http.post('*/api/backend/memes', () => {
        calls += 1;
        return new HttpResponse(null, { status: 503 });
      }),
    );
    await expect(apiClient.post('/memes', { schema: memeSchema, body: {} })).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
    expect(calls).toBe(1);
  });
});
