# Error Handling Rules

1. Every major route segment has an `error.tsx`.
2. The app has `app/global-error.tsx` and `app/not-found.tsx`.
3. Use typed `AppError` subclasses with a `code` and HTTP `status`.
4. Server Actions return `ActionResult<T>`. They never throw errors to the client.
5. Call `notFound()` when a resource doesn't exist.
6. Never show stack traces, SQL or internal messages to users.
7. Report every unexpected error to Sentry (or the configured monitor).
8. No empty `catch` blocks. Log, rethrow or convert every error.
9. Only catch errors you can handle. Let the rest reach the boundary.

## AppError
```ts
// src/lib/errors.ts
export type ErrorCode =
  | 'VALIDATION_ERROR' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND'
  | 'CONFLICT' | 'RATE_LIMITED' | 'EXTERNAL_SERVICE_ERROR' | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode = 'INTERNAL_ERROR',
    public readonly status = 500,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Invalid input') { super(message, 'VALIDATION_ERROR', 422); }
}
export class UnauthorizedError extends AppError {
  constructor(message = 'Please sign in') { super(message, 'UNAUTHORIZED', 401); }
}
export class ForbiddenError extends AppError {
  constructor(message = 'You do not have access') { super(message, 'FORBIDDEN', 403); }
}
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') { super(`${resource} not found`, 'NOT_FOUND', 404); }
}
```

## ActionResult
```ts
// src/lib/action-result.ts
import { AppError, type ErrorCode } from './errors';
import { logger } from './logger';

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: ErrorCode; message: string; fieldErrors?: Record<string, string[] | undefined> } };

export const ok = <T>(data: T): ActionResult<T> => ({ success: true, data });

export const fail = (
  code: ErrorCode,
  message: string,
  fieldErrors?: Record<string, string[] | undefined>,
): ActionResult<never> => ({ success: false, error: { code, message, fieldErrors } });

export function toActionError(error: unknown): ActionResult<never> {
  if (error instanceof AppError) return fail(error.code, error.message);
  logger.error({ error }, 'Unexpected action error');
  return fail('INTERNAL_ERROR', 'Something went wrong. Please try again.');
}
```

## Error boundary
```tsx
// src/app/(dashboard)/error.tsx
'use client';
import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      <p>Please try again. Reference: {error.digest}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

## notFound
```tsx
import { notFound } from 'next/navigation';

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await findOrder(orderId);
  if (!order) notFound();
  return <OrderDetails order={order} />;
}
```

## Do / Don't
```ts
// ❌ Bad
try { await save(); } catch (e) {}
catch (e) { return { error: e.stack }; }
throw new Error('User 42 not found in table users_v2');

// ✅ Good
try {
  await save();
} catch (error) {
  logger.error({ error }, 'Failed to save settings');
  return fail('INTERNAL_ERROR', 'Could not save settings');
}
throw new NotFoundError('User');
```
