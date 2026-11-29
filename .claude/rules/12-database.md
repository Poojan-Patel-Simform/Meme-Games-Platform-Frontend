---
paths:
  - "src/server/**"
  - "prisma/**"
  - "drizzle/**"
---

# Database Rules

1. Use Prisma or Drizzle with a single client instance.
2. DB access happens only in `src/server/` (repositories). Never in components or actions directly.
3. Repositories return DTOs or domain types, never raw rows with sensitive fields.
4. Use transactions for multi-step writes.
5. Version migrations, review them in PRs and run them in CI/CD before deploy.
6. Never edit an already-applied migration.
7. Index columns used in `WHERE`, `JOIN` and `ORDER BY`.
8. Use connection pooling in serverless environments.
9. Always paginate list queries. Never fetch unbounded rows.
10. Select only the columns you need.

## Examples

### Singleton client
```ts
// src/server/db.ts
import 'server-only';
import { PrismaClient } from '@prisma/client';
import { env } from '@/lib/env';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({ log: env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'] });

if (env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
```

### Repository with select + pagination
```ts
// src/server/repositories/users.repository.ts
import 'server-only';
import { db } from '@/server/db';

const PUBLIC_USER_SELECT = { id: true, name: true, email: true, avatarUrl: true, createdAt: true } as const;

export const usersRepository = {
  findById(id: string) {
    return db.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT });
  },

  async list({ page, limit }: { page: number; limit: number }) {
    const [items, total] = await db.$transaction([
      db.user.findMany({ select: PUBLIC_USER_SELECT, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      db.user.count(),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },
};
```

```ts
// ❌ Bad — returns passwordHash, unbounded, called from a component
const users = await db.user.findMany();
```

### Transaction
```ts
export async function transferCredits({ fromId, toId, amount }: TransferInput): Promise<void> {
  await db.$transaction(async (tx) => {
    const sender = await tx.wallet.update({ where: { userId: fromId }, data: { balance: { decrement: amount } } });
    if (sender.balance < 0) throw new ConflictError('Insufficient balance');
    await tx.wallet.update({ where: { userId: toId }, data: { balance: { increment: amount } } });
  });
}
```

### Indexes
```prisma
model Order {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  status    String
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId, createdAt])
  @@index([status])
  @@map("orders")
}
```
