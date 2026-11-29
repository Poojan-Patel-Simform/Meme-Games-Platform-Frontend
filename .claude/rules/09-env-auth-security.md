# Environment, Auth & Security Rules

## Environment
1. Validate all env variables in `src/lib/env.ts` with Zod (`@t3-oss/env-nextjs`).
2. The build fails if a required variable is missing or invalid. Set `SKIP_ENV_VALIDATION=1` only for tooling that needs no real values.
3. Read env only through `env.ts`. Never use `process.env` directly elsewhere (ESLint enforces this; `*.config.*` files are exempt).
4. Use the `NEXT_PUBLIC_` prefix only for values safe to show publicly.
5. Commit `.env.example`; keep real values in `.env.local` or the Vercel project settings.

## Authentication & Authorization
6. The backend owns sessions. It issues an `httpOnly`, `Secure`, `SameSite=Lax` cookie; the frontend never reads, stores or forwards tokens. Never use `localStorage` for auth.
7. `proxy.ts` handles request IDs and redirects only. It is not a security boundary.
8. The backend enforces authorization. UI gating (hiding buttons, redirecting) is convenience only.
9. Never trust user IDs, roles or prices held on the client; the backend re-checks them.
10. Handle `401` from the API centrally (one place, e.g. the query client) by redirecting to sign-in.

## Security
11. Security headers and a static CSP are set in `next.config.ts` (see `docs/adr/0001`). Do not add a nonce-based CSP without revisiting that ADR.
12. No `dangerouslySetInnerHTML` without sanitizing (DOMPurify).
13. No SQL in this repo. Treat all backend data as untrusted when rendering.
14. Protect mutating Route Handlers against CSRF with `assertSameOrigin()`.
15. Run `npm audit` and Dependabot in CI.
16. Validate file uploads by MIME type, extension and size before sending them to the backend.

## Examples

### env.ts
```ts
// src/lib/env.ts
export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_BASE_URL: z.string().url(),
  },
  client: { NEXT_PUBLIC_APP_URL: z.string().url() },
  runtimeEnv: { NODE_ENV: process.env.NODE_ENV, API_BASE_URL: process.env.API_BASE_URL, NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL },
});
```

```ts
// ❌ Bad
const url = process.env.API_BASE_URL;
// ✅ Good
import { env } from '@/lib/env';
const url = env.API_BASE_URL;
```

### Proxy — request ID and redirects only
```ts
// src/proxy.ts
export function proxy(request: NextRequest): NextResponse {
  const requestId = request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set(REQUEST_ID_HEADER, requestId);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}
```

### CSRF guard in a Route Handler
```ts
export async function POST(request: Request): Promise<NextResponse> {
  try {
    assertSameOrigin(request);
    // ...validate body with Zod, then act
  } catch (error) {
    return errorResponse(error, request);
  }
}
```

### XSS
```tsx
// ❌ Bad
<div dangerouslySetInnerHTML={{ __html: comment.body }} />
// ✅ Good
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.body) }} />
```

### Upload validation
```ts
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

export const uploadSchema = z.instanceof(File)
  .refine((f) => f.size <= MAX_UPLOAD_BYTES, 'File must be ≤ 5MB')
  .refine((f) => (ALLOWED_TYPES as readonly string[]).includes(f.type), 'Unsupported file type');
```
