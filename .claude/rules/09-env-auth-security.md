# Environment, Auth & Security Rules

## Environment
1. Validate all env variables in `src/lib/env.ts` with Zod.
2. The build fails if a required variable is missing or invalid.
3. Read env only through `env.ts`. Never use `process.env` directly elsewhere.
4. Use the `NEXT_PUBLIC_` prefix only for values safe to show publicly.
5. Keep separate env files per environment: local, dev, staging, production.

## Authentication & Authorization
6. Store sessions in `httpOnly`, `Secure`, `SameSite=Lax` cookies. Never in `localStorage`.
7. Middleware handles redirects only. It is not a security boundary.
8. Check authorization in the data access layer, actions and handlers.
9. Use one centralized `getSession()` / `requireUser()` / `requireRole()`.
10. Never trust user IDs, roles or prices sent from the client.

## Security
11. Set security headers and a nonce-based CSP.
12. No `dangerouslySetInnerHTML` without sanitizing (DOMPurify).
13. Use ORM or parameterized queries only. Never concatenate SQL.
14. Protect mutating Route Handlers against CSRF (check `Origin`).
15. Run `pnpm audit` and Dependabot/Renovate in CI.
16. Never log secrets, tokens, passwords or personal data.
17. Validate file uploads by MIME type, extension and size.

## Examples

### env.ts
```ts
// src/lib/env.ts
import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'test', 'production']),
    DATABASE_URL: z.string().url(),
    API_BASE_URL: z.string().url(),
    API_TOKEN: z.string().min(1),
    AUTH_SECRET: z.string().min(32),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    API_BASE_URL: process.env.API_BASE_URL,
    API_TOKEN: process.env.API_TOKEN,
    AUTH_SECRET: process.env.AUTH_SECRET,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
});
```

```ts
// ❌ Bad
const key = process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY;
// ✅ Good
import { env } from '@/lib/env';
const key = env.STRIPE_SECRET_KEY;
```

### Centralized auth helpers
```ts
// src/server/auth.ts
import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';

export const getSession = cache(async (): Promise<Session | null> => {
  /* read + verify session cookie */
});

export async function requireUser(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session.user;
}

export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.roles.includes(role)) throw new ForbiddenError();
  return user;
}
```

### Authorize in the action, not only middleware
```ts
// ❌ Bad — trusts client-sent userId; relies on middleware
'use server';
export async function deleteOrder(orderId: string, userId: string) {
  await db.order.delete({ where: { id: orderId } });
}

// ✅ Good
'use server';
export async function deleteOrder(orderId: string): Promise<ActionResult<null>> {
  try {
    const user = await requireUser();
    const order = await ordersRepository.findById(orderId);
    if (!order || order.ownerId !== user.id) throw new ForbiddenError();
    await ordersRepository.delete(orderId);
    return ok(null);
  } catch (error) {
    return toActionError(error);
  }
}
```

### Middleware — redirects only
```ts
// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard', '/settings'];

export function middleware(request: NextRequest) {
  const hasSession = request.cookies.has('session');
  const isProtected = PROTECTED_PREFIXES.some((p) => request.nextUrl.pathname.startsWith(p));
  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };
```

### Security headers
```ts
// next.config.ts
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};
export default nextConfig;
```

### XSS & SQL
```tsx
// ❌ Bad
<div dangerouslySetInnerHTML={{ __html: comment.body }} />
await db.$queryRawUnsafe(`SELECT * FROM users WHERE email = '${email}'`);

// ✅ Good
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.body) }} />
await db.user.findUnique({ where: { email } });
```

### Upload validation
```ts
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

export const uploadSchema = z.instanceof(File)
  .refine((f) => f.size <= MAX_UPLOAD_BYTES, 'File must be ≤ 5MB')
  .refine((f) => (ALLOWED_TYPES as readonly string[]).includes(f.type), 'Unsupported file type');
```
