---
paths:
  - "src/lib/api-client.ts"
  - "src/**/*.service.ts"
  - "src/features/**"
---

# Backend API Integration Rules

The browser calls the backend through the same-origin proxy `/api/backend/*` (rewritten in `next.config.ts` to `API_BASE_URL`). Auth is the backend's `httpOnly` session cookie; the frontend never stores or sends tokens.

1. All HTTP calls go through `src/lib/api-client.ts`.
2. Each backend resource has one `*.service.ts` exposing `get`/`list`/`create`/`update`/`delete` functions. Query hooks call services.
3. Components and hooks never call `fetch` directly.
4. Every request has a timeout (default 10s).
5. Retry only idempotent requests (GET, PUT, DELETE) with exponential backoff, max 3 attempts. TanStack Query retries only non-4xx errors.
6. Normalize every HTTP or network error into `AppError`.
7. Validate every response with Zod.
8. Map API DTOs to domain models in the service. UI never uses raw DTOs.
9. No secrets in the frontend. Never use `NEXT_PUBLIC_*` for keys or tokens.
10. Never log request bodies containing tokens or personal data.

## Service
```ts
// src/features/memes/services/memes.service.ts
import { apiClient } from '@/lib/api-client';
import { memeDtoSchema, toMeme, type Meme } from '../schemas/meme.schema';

export async function getMemeById(id: string): Promise<Meme> {
  const dto = await apiClient.get(`/memes/${encodeURIComponent(id)}`, { schema: memeDtoSchema });
  return toMeme(dto);
}
```

## Schema + DTO mapping
```ts
// src/features/memes/schemas/meme.schema.ts
export const memeDtoSchema = z.object({
  id: z.string(),
  image_url: z.string().url(),
  created_at: z.string().datetime(),
});
export type MemeDto = z.infer<typeof memeDtoSchema>;

export type Meme = { id: string; imageUrl: string; createdAt: Date };

export function toMeme(dto: MemeDto): Meme {
  return { id: dto.id, imageUrl: dto.image_url, createdAt: new Date(dto.created_at) };
}
```

## Usage
```tsx
// ❌ Bad
useEffect(() => { fetch('https://api.example.com/memes', { headers: { Authorization: `Bearer ${token}` } }); }, []);

// ✅ Good — hook wraps the service, component only renders
const { data: meme, isPending } = useMeme(memeId);
```
