---
paths:
  - "src/app/api/**"
  - "src/**/*.action.ts"
---

# API Conventions Rules (Route Handlers & Server Actions)

1. Use Server Actions for in-app mutations (forms, buttons).
2. Use Route Handlers only for webhooks, public APIs, mobile clients and file streams.
3. Version API routes: `/api/v1/...`.
4. Paths use plural nouns in kebab-case. No verbs in paths.
5. Use correct HTTP verbs and status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500).
6. Every response uses one envelope: `{ success, data, error, meta }`.
7. Validate the body, params and searchParams with Zod before use.
8. Check authentication and authorization inside every action and handler.
9. Server Actions return `ActionResult<T>`. They never throw to the client.
10. List endpoints support `page`, `limit` (max 100), `sort` and filters.
11. Verify webhook signatures before processing.
12. Use idempotency keys for payments and webhooks.
13. Rate-limit public endpoints.

## Routes

| Action | Method | Path | Success |
|---|---|---|---|
| List | GET | `/api/v1/orders?page=1&limit=20&sort=-createdAt` | 200 |
| Get one | GET | `/api/v1/orders/{orderId}` | 200 |
| Create | POST | `/api/v1/orders` | 201 |
| Replace / update | PUT / PATCH | `/api/v1/orders/{orderId}` | 200 |
| Delete | DELETE | `/api/v1/orders/{orderId}` | 204 |

```
❌ /api/getOrders   /api/order/create   /api/Orders
✅ GET /api/v1/orders   POST /api/v1/orders
```

## Response envelope
```ts
// src/types/api.ts
export type ApiSuccess<T> = { success: true; data: T; meta?: PaginationMeta };
export type ApiFailure = {
  success: false;
  error: { code: ErrorCode; message: string; details?: Record<string, string[]> };
};
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
export type PaginationMeta = { page: number; limit: number; total: number; totalPages: number };
```

```json
{ "success": true, "data": [{ "id": "o_1" }], "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid input", "details": { "email": ["Invalid email"] } } }
```

## Route Handler example
```ts
// src/app/api/v1/orders/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { listOrdersQuerySchema, createOrderSchema } from '@/features/orders/schemas/order.schema';
import { ordersService } from '@/features/orders/services/orders.service';
import { requireUser } from '@/server/auth';
import { apiError, apiSuccess } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const query = listOrdersQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const { items, meta } = await ordersService.list(user.id, query);
    return apiSuccess(items, { meta });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const input = createOrderSchema.parse(await request.json());
    const order = await ordersService.create(user.id, input);
    return apiSuccess(order, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
```

```ts
// src/lib/api-response.ts
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';

export function apiSuccess<T>(data: T, opts: { status?: number; meta?: PaginationMeta } = {}) {
  return NextResponse.json({ success: true, data, meta: opts.meta }, { status: opts.status ?? 200 });
}

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: error.flatten().fieldErrors } },
      { status: 422 },
    );
  }
  if (error instanceof AppError) {
    return NextResponse.json({ success: false, error: { code: error.code, message: error.message } }, { status: error.status });
  }
  logger.error({ error }, 'Unhandled API error');
  return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } }, { status: 500 });
}
```

## Server Action example
```ts
// src/features/orders/actions/create-order.action.ts
'use server';
import { revalidateTag } from 'next/cache';
import { createOrderSchema } from '../schemas/order.schema';
import { ordersService } from '../services/orders.service';
import { requireUser } from '@/server/auth';
import { ok, fail, toActionError, type ActionResult } from '@/lib/action-result';

export async function createOrder(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) return fail('VALIDATION_ERROR', 'Invalid input', parsed.error.flatten().fieldErrors);

  try {
    const user = await requireUser();
    const order = await ordersService.create(user.id, parsed.data);
    revalidateTag(CACHE_TAGS.orders);
    return ok({ id: order.id });
  } catch (error) {
    return toActionError(error);
  }
}
```

## Webhook example
```ts
// src/app/api/v1/webhooks/stripe/route.ts
export async function POST(request: NextRequest) {
  const signature = request.headers.get('stripe-signature');
  const body = await request.text();
  if (!signature) return apiError(new UnauthorizedError('Missing signature'));

  const event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  if (await webhookEventsRepository.exists(event.id)) return apiSuccess({ received: true }); // idempotent

  await handleStripeEvent(event);
  await webhookEventsRepository.save(event.id);
  return apiSuccess({ received: true });
}
```
