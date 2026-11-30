# Error Handling Rules

1. Every major route segment has an `error.tsx`.
2. The app has `app/global-error.tsx` and `app/not-found.tsx`.
3. Use typed `AppError` subclasses (`src/lib/errors.ts`) with a `code` and HTTP `status`.
4. Services and mutations throw `AppError`. UI reads `error` from `useQuery` / `useMutation` and renders a friendly message.
5. Call `notFound()` in Server Components when a resource doesn't exist.
6. Never show stack traces, SQL or internal messages to users.
7. Report every unexpected client error through `reportClientError` (beacon to `/api/v1/client-errors`, logged by pino on the server).
8. No empty `catch` blocks. Log, rethrow or convert every error.
9. Only catch errors you can handle. Let the rest reach the boundary.
10. Route Handlers return errors through `errorResponse()` (includes the request ID).

## AppError
```ts
// src/lib/errors.ts
throw new NotFoundError('Meme');                       // 404, code NOT_FOUND
throw new ExternalServiceError('Upstream failed', 502); // code EXTERNAL_SERVICE_ERROR
```

## Error boundary
```tsx
// src/app/error.tsx
'use client';
export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { reportClientError({ error }); }, [error]);
  return <ErrorView reference={error.digest} onRetry={reset} />;
}
```

## Showing mutation errors
```tsx
const { mutate, error, isPending } = useCreateMeme();
{error instanceof ValidationError && <FieldErrors errors={error.fieldErrors} />}
```

## Do / Don't
```ts
// ❌ Bad
try { await save(); } catch (e) {}
catch (e) { return { error: e.stack }; }
throw new Error('User 42 not found in table users_v2');

// ✅ Good
throw new NotFoundError('User');
```
