---
paths:
  - "src/**/*.tsx"
---

# Components, Rendering & Styling Rules

## Server vs Client
1. Components are Server Components by default.
2. Add `'use client'` only to leaf components that need state, effects, event handlers or browser APIs.
3. Never import a server-only module (`db`, `env` secrets, services) into a client component.
4. Pass only serializable props (no functions, class instances or Dates) from server to client.
5. Never pass secrets or full DB records to client components. Pass only the fields needed.
6. Wrap slow sections in `<Suspense>` with a skeleton fallback.
7. Every route segment that loads data has a `loading.tsx`.
8. Handle loading, empty and error states in every data view.

## Styling
9. Use Tailwind with design tokens (CSS variables). No hard-coded hex colors in components.
10. UI primitives live in `components/ui` (shadcn/ui style).
11. Merge class names with `cn()`.
12. No inline `style` except for dynamic values.
13. Design mobile-first (`base` → `sm:` → `md:` → `lg:`).
14. Implement dark mode with CSS variables.

## Examples

### Push `'use client'` to the leaf
```tsx
// ❌ Bad — whole page becomes client-side because of one button
'use client';
export default function ProductPage() {
  const [qty, setQty] = useState(1);
  const product = use(fetchProduct());
  return (<div>{/* big static markup */}<button onClick={() => setQty(qty + 1)}>+</button></div>);
}
```

```tsx
// ✅ Good — server page, small client leaf
// app/(shop)/products/[productId]/page.tsx
import { getProduct, ProductDetails, AddToCartButton } from '@/features/products';

type PageProps = { params: Promise<{ productId: string }> };

export default async function ProductPage({ params }: PageProps) {
  const { productId } = await params;
  const product = await getProduct(productId);
  return (
    <>
      <ProductDetails product={product} />
      <AddToCartButton productId={product.id} />
    </>
  );
}

// features/products/components/add-to-cart-button.tsx
'use client';
export function AddToCartButton({ productId }: { productId: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button disabled={isPending} onClick={() => startTransition(() => addToCart(productId))}>
      Add to cart
    </Button>
  );
}
```

### Server-only guard
```ts
// src/server/repositories/users.repository.ts
import 'server-only';
import { db } from '@/server/db';
```

### Pass only what the client needs
```tsx
// ❌ Bad — leaks passwordHash, internal fields
<ProfileCard user={dbUser} />

// ✅ Good
<ProfileCard user={{ name: dbUser.name, avatarUrl: dbUser.avatarUrl }} />
```

### Suspense streaming
```tsx
export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <Suspense fallback={<StatsSkeleton />}>
        <StatsCards />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <RecentOrders />
      </Suspense>
    </>
  );
}
```

### Styling
```tsx
// ❌ Bad
<div style={{ color: '#3b82f6', padding: 16 }} className={'card ' + (active ? 'active' : '')} />

// ✅ Good
import { cn } from '@/lib/cn';
<div className={cn('rounded-lg bg-card p-4 text-primary', isActive && 'ring-2 ring-ring')} />

// ✅ Inline style only for dynamic values
<div className="h-2 rounded bg-primary" style={{ width: `${progress}%` }} />
```

```ts
// src/lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```
