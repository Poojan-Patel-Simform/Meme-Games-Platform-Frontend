import type { z } from 'zod';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestOptions<T> = Omit<RequestInit, 'body' | 'method'> & {
  schema: z.ZodType<T>;
  body?: unknown;
  timeoutMs?: number;
};

export type ReadOptions<T> = Omit<RequestOptions<T>, 'body'>;
