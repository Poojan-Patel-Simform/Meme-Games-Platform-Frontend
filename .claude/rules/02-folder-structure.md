# Folder Structure Rules

1. `src/app/` contains routing files only (`page`, `layout`, `loading`, `error`, `not-found`, `route`).
2. Business logic lives in `src/features/<feature>/`.
3. A feature has: `components/`, `actions/`, `services/`, `schemas/`, `hooks/`, `types.ts`, `index.ts`.
4. Move code to `components/shared`, `lib/` or `hooks/` only when 2+ features use it.
5. Import other features only through their `index.ts`.
6. Lower layers never import higher layers: `components/ui` → `components/shared` → `features` → `app`.
7. Server-only code lives in `src/server/` and starts with `import 'server-only'`.
8. Use route groups `(name)` to share layouts without changing URLs.
9. Nesting inside a feature goes at most 4 levels deep.

## Structure

```
src/
├── app/
│   ├── (marketing)/page.tsx
│   ├── (auth)/login/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── orders/
│   │       ├── page.tsx
│   │       └── [orderId]/page.tsx
│   ├── api/v1/orders/route.ts
│   ├── layout.tsx
│   ├── global-error.tsx
│   └── not-found.tsx
├── features/orders/
│   ├── components/order-table.tsx
│   ├── actions/create-order.action.ts
│   ├── services/orders.service.ts
│   ├── schemas/order.schema.ts
│   ├── hooks/use-order-filters.ts
│   ├── types.ts
│   └── index.ts
├── components/{ui,shared,providers}/
├── lib/{api-client,env,logger,errors,utils}.ts
├── server/{db,auth,repositories}/
├── hooks/  types/  constants/  config/
├── middleware.ts
└── instrumentation.ts
```

## Examples

```tsx
// ❌ Bad — app/(dashboard)/orders/page.tsx contains business logic
export default async function OrdersPage() {
  const res = await fetch(`${process.env.API_URL}/orders`);
  const orders = await res.json();
  const total = orders.reduce((s: number, o: any) => s + o.amount, 0);
  return <table>{/* 150 lines of markup */}</table>;
}
```

```tsx
// ✅ Good — the page only composes
import { listOrders, OrderTable, OrderSummary } from '@/features/orders';

export default async function OrdersPage() {
  const orders = await listOrders();
  return (
    <>
      <OrderSummary orders={orders} />
      <OrderTable orders={orders} />
    </>
  );
}
```

```ts
// ❌ Bad — deep import into another feature
import { OrderTable } from '@/features/orders/components/order-table';
// ✅ Good — through the public API
import { OrderTable } from '@/features/orders';
```
