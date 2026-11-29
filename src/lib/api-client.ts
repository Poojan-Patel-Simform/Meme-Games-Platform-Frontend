import type { z } from 'zod';
import {
  API_PROXY_PATH,
  DEFAULT_TIMEOUT_MS,
  IDEMPOTENT_METHODS,
  MAX_RETRIES,
  RETRY_BASE_DELAY_MS,
} from '@/constants/api';
import { AppError, ExternalServiceError, errorFromResponse } from '@/lib/errors';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type RequestOptions<T> = Omit<RequestInit, 'body' | 'method'> & {
  schema: z.ZodType<T>;
  body?: unknown;
  timeoutMs?: number;
};

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function isTransient(error: unknown): boolean {
  if (error instanceof ExternalServiceError) return error.status >= 500 || error.status === 429;
  return (
    error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError')
  );
}

function toAppError(error: unknown): AppError {
  return error instanceof AppError
    ? error
    : new ExternalServiceError('Upstream request failed', 502, error);
}

async function send<T>(method: HttpMethod, path: string, options: RequestOptions<T>): Promise<T> {
  const { schema, body, timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...init } = options;
  const response = await fetch(`${API_PROXY_PATH}${path}`, {
    ...init,
    method,
    credentials: 'include',
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...headers },
    signal: init.signal ?? AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw errorFromResponse(response);
  return schema.parse(await response.json());
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions<T>,
): Promise<T> {
  const canRetry = IDEMPOTENT_METHODS.includes(method);
  for (let attempt = 1; ; attempt++) {
    try {
      return await send(method, path, options);
    } catch (error) {
      const shouldRetry = canRetry && attempt < MAX_RETRIES && isTransient(error);
      if (!shouldRetry) throw toAppError(error);
      await sleep(2 ** attempt * RETRY_BASE_DELAY_MS);
    }
  }
}

type ReadOptions<T> = Omit<RequestOptions<T>, 'body'>;

/**
 * Typed HTTP client for the backend API (via the same-origin proxy).
 * Adds a timeout, retries idempotent calls, validates responses with Zod and
 * normalizes failures into `AppError`.
 */
export const apiClient = {
  get: <T>(path: string, opts: ReadOptions<T>): Promise<T> => request('GET', path, opts),
  post: <T>(path: string, opts: RequestOptions<T>): Promise<T> => request('POST', path, opts),
  put: <T>(path: string, opts: RequestOptions<T>): Promise<T> => request('PUT', path, opts),
  patch: <T>(path: string, opts: RequestOptions<T>): Promise<T> => request('PATCH', path, opts),
  delete: <T>(path: string, opts: ReadOptions<T>): Promise<T> => request('DELETE', path, opts),
};
