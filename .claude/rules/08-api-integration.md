---
paths:
  - "src/lib/api-client.ts"
  - "src/**/*.service.ts"
  - "src/features/**"
---

# External API Integration Rules

1. All HTTP calls go through `src/lib/api-client.ts`.
2. Each external service or backend resource has one `*.service.ts`.
3. Components and pages never call `fetch` on third-party APIs directly.
4. Every request has a timeout (default 10s).
5. Retry only idempotent requests (GET, PUT, DELETE) with exponential backoff. Max 3 attempts.
6. Normalize every HTTP or network error into `AppError`.
7. Validate every external response with Zod.
8. Map API DTOs to domain models before use. UI never uses raw DTOs.
9. Keep API keys on the server. Call third parties from the server (services or route handlers).
10. Never log request bodies containing tokens or personal data.

## API client
```ts
// src/lib/api-client.ts
import 'server-only';
import type { z } from 'zod';
import { env } from '@/lib/env';
import { AppError, ExternalServiceError } from '@/lib/errors';
import { logger } from '@/lib/logger';

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 3;
const IDEMPOTENT_METHODS = new Set(['GET', 'PUT', 'DELETE']);

type RequestOptions<T> = Omit<RequestInit, 'body'> & {
  schema: z.ZodType<T>;
  body?: unknown;
  timeoutMs?: number;
};

async function request<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const { schema, body, timeoutMs = DEFAULT_TIMEOUT_MS, method = 'GET', ...init } = options;
  const canRetry = IDEMPOTENT_METHODS.has(method);

  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(`${env.API_BASE_URL}${path}`, {
        ...init,
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.API_TOKEN}`, ...init.headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw await ExternalServiceError.fromResponse(response);
      return schema.parse(await response.json());
    } catch (error) {
      const isRetryable = canRetry && attempt < MAX_RETRIES && isTransient(error);
      if (!isRetryable) throw toAppError(error);
      logger.warn({ path, attempt }, 'Retrying API request');
      await sleep(2 ** attempt * 100);
    }
  }
}

function isTransient(error: unknown): boolean {
  if (error instanceof ExternalServiceError) return error.status >= 500 || error.status === 429;
  return error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError');
}

function toAppError(error: unknown): AppError {
  return error instanceof AppError ? error : new ExternalServiceError('Upstream request failed', 502, error);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const apiClient = {
  get: <T>(path: string, opts: Omit<RequestOptions<T>, 'method' | 'body'>) => request(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, opts: Omit<RequestOptions<T>, 'method'>) => request(path, { ...opts, method: 'POST' }),
  put: <T>(path: string, opts: Omit<RequestOptions<T>, 'method'>) => request(path, { ...opts, method: 'PUT' }),
  patch: <T>(path: string, opts: Omit<RequestOptions<T>, 'method'>) => request(path, { ...opts, method: 'PATCH' }),
  delete: <T>(path: string, opts: Omit<RequestOptions<T>, 'method' | 'body'>) => request(path, { ...opts, method: 'DELETE' }),
};
```

## Schema + DTO mapping
```ts
// src/features/users/schemas/user.schema.ts
import { z } from 'zod';

export const userDtoSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  avatar_url: z.string().url().nullable(),
  created_at: z.string().datetime(),
});
export type UserDto = z.infer<typeof userDtoSchema>;

export type User = { id: string; fullName: string; avatarUrl: string | null; createdAt: Date };

export function toUser(dto: UserDto): User {
  return {
    id: dto.id,
    fullName: `${dto.first_name} ${dto.last_name}`,
    avatarUrl: dto.avatar_url,
    createdAt: new Date(dto.created_at),
  };
}
```

## Service
```ts
// src/features/users/services/users.service.ts
import 'server-only';
import { apiClient } from '@/lib/api-client';
import { userDtoSchema, toUser, type User } from '../schemas/user.schema';

export async function getUserById(id: string): Promise<User> {
  const dto = await apiClient.get(`/users/${encodeURIComponent(id)}`, {
    schema: userDtoSchema,
    next: { revalidate: 60, tags: [`user:${id}`] },
  });
  return toUser(dto);
}
```

## Usage
```tsx
// ❌ Bad — component calls third-party API with a secret
'use client';
useEffect(() => {
  fetch('https://api.vendor.com/users', { headers: { Authorization: `Bearer ${process.env.NEXT_PUBLIC_VENDOR_KEY}` } });
}, []);

// ✅ Good — server component uses the service
export default async function UserPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const user = await getUserById(userId);
  return <UserProfile user={user} />;
}
```
