# Logging & Monitoring Rules

1. Use the structured logger (pino, `src/lib/logger.ts`) on the server. No `console.log`.
2. Log levels: `error` (failures), `warn` (recoverable), `info` (business events), `debug` (dev only).
3. Logs are objects with context, not string concatenation.
4. Every request has a request ID (set in `proxy.ts`, header `x-request-id`), included in every log line and error response.
5. Never log secrets, tokens, passwords, card data or personal data. Redaction is configured in the logger.
6. No third-party error monitor or tracing is configured. `src/instrumentation.ts` is the seam to add one; adding one needs an ADR.
7. The app has `GET /api/v1/health` (app status only; no database).
8. Track Web Vitals in production (`WebVitals` provider → `POST /api/v1/vitals`).
9. Client errors reach the server log via `reportClientError` → `POST /api/v1/client-errors`.
10. Set alerts on error rate, latency and health-check failures in the hosting platform (Vercel).

## Examples

### Logger
```ts
// ❌ Bad
console.log('meme created ' + meme.id + ' by ' + user.email);
// ✅ Good
logger.info({ memeId: meme.id, requestId }, 'Meme created');
```

### Route Handler with request ID
```ts
export async function POST(request: Request): Promise<NextResponse> {
  try {
    assertSameOrigin(request);
    logger.info({ requestId: request.headers.get(REQUEST_ID_HEADER) }, 'Something happened');
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error, request);
  }
}
```

### Web Vitals
```tsx
// src/components/providers/web-vitals.tsx
'use client';
export function WebVitals() {
  useReportWebVitals((metric) => navigator.sendBeacon('/api/v1/vitals', JSON.stringify(metric)));
  return null;
}
```
