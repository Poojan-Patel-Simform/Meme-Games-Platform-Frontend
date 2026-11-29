# Logging & Monitoring Rules

1. Use a structured logger (pino) on the server. No `console.log`.
2. Log levels: `error` (failures), `warn` (recoverable), `info` (business events), `debug` (dev only).
3. Logs are objects with context, not string concatenation.
4. Every request has a request ID, included in every log line and error response.
5. Never log secrets, tokens, passwords, card data or personal data. Configure redaction.
6. Set up Sentry and OpenTelemetry in `instrumentation.ts`.
7. Every app has `GET /api/v1/health`.
8. Track Web Vitals in production.
9. Set alerts on error rate, latency and health-check failures.

## Examples

### Logger
```ts
// src/lib/logger.ts
import 'server-only';
import pino from 'pino';
import { env } from '@/lib/env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: ['password', 'token', 'authorization', '*.password', '*.token', 'req.headers.cookie'],
  base: { service: 'web' },
});
```

```ts
// ❌ Bad
console.log('order created ' + order.id + ' by ' + user.email);
// ✅ Good
logger.info({ orderId: order.id, userId: user.id, requestId }, 'Order created');
```

### Request ID in middleware
```ts
export function middleware(request: NextRequest) {
  const requestId = request.headers.get('x-request-id') ?? crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set('x-request-id', requestId);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('x-request-id', requestId);
  return response;
}
```

### instrumentation.ts
```ts
// src/instrumentation.ts
import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') await import('../sentry.server.config');
  if (process.env.NEXT_RUNTIME === 'edge') await import('../sentry.edge.config');
}

export const onRequestError = Sentry.captureRequestError;
```

### Health check
```ts
// src/app/api/v1/health/route.ts
export const dynamic = 'force-dynamic';

export async function GET() {
  const isDbHealthy = await db.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
  return NextResponse.json(
    { status: isDbHealthy ? 'ok' : 'degraded', version: process.env.APP_VERSION, timestamp: new Date().toISOString() },
    { status: isDbHealthy ? 200 : 503 },
  );
}
```

### Web Vitals
```tsx
// src/components/providers/web-vitals.tsx
'use client';
import { useReportWebVitals } from 'next/web-vitals';

export function WebVitals() {
  useReportWebVitals((metric) => {
    navigator.sendBeacon('/api/v1/vitals', JSON.stringify(metric));
  });
  return null;
}
```
