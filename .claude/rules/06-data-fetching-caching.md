---
paths:
  - "src/app/**"
  - "src/features/**"
  - "src/server/**"
---

# Data Fetching & Caching Rules

1. Fetch data on the server (Server Components, server functions). Never in `useEffect`.
2. Run independent requests in parallel with `Promise.all`. No request waterfalls.
3. Every fetch has an explicit caching decision (`revalidate`, `tags`, `no-store` or `'use cache'`).
4. Revalidate by tag or path after every mutation.
5. Use `React.cache` to dedupe the same call within one request.
6. Use TanStack Query only for polling, infinite scroll or optimistic client-side updates.
7. Pre-render known dynamic paths with `generateStaticParams`.
8. Keep cache tags in one constants file.

## Examples

### No useEffect fetching
```tsx
// ❌ Bad
'use client';
export function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { fetch('/api/orders').then((r) => r.json()).then(setOrders); }, []);
  return <OrderTable orders={orders} />;
}

// ✅ Good
export default async function OrdersPage() {
  const orders = await listOrders();
  return <OrderTable orders={orders} />;
}
```

### Parallel, not sequential
```ts
// ❌ Bad — waterfall
const user = await getUser(id);
const orders = await listOrdersByUser(id);
const invoices = await listInvoicesByUser(id);

// ✅ Good
const [user, orders, invoices] = await Promise.all([
  getUser(id),
  listOrdersByUser(id),
  listInvoicesByUser(id),
]);
```

### Explicit caching + tags
```ts
// src/constants/cache-tags.ts
export const CACHE_TAGS = {
  products: 'products',
  product: (id: string) => `product:${id}`,
} as const;

// features/products/services/products.service.ts
import 'server-only';
export async function listProducts(): Promise<Product[]> {
  return apiClient.get('/products', {
    schema: productListSchema,
    next: { revalidate: 300, tags: [CACHE_TAGS.products] },
  });
}

export async function getCurrentUserCart(): Promise<Cart> {
  return apiClient.get('/cart', { schema: cartSchema, cache: 'no-store' }); // per-user data
}
```

### Revalidate after mutation
```ts
'use server';
import { revalidateTag } from 'next/cache';

export async function updateProduct(input: unknown): Promise<ActionResult<Product>> {
  // ...validate, authorize, save
  revalidateTag(CACHE_TAGS.products);
  revalidateTag(CACHE_TAGS.product(product.id));
  return ok(product);
}
```

### Dedupe within a request
```ts
import { cache } from 'react';
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await getSession();
  return session ? usersRepository.findById(session.userId) : null;
});
```

### Static params
```ts
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = await listPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
```
