---
paths:
  - "src/app/**"
  - "src/features/**"
  - "src/hooks/**"
---

# Data Fetching & Caching Rules

All backend data is fetched in the browser with TanStack Query (see `docs/adr/0002`).

1. Backend data is read with `useQuery` / `useInfiniteQuery` and written with `useMutation`. Never fetch in `useEffect`.
2. Every query has a key from a feature-level query-key factory. Never inline key arrays in components.
3. Every query hook sets an explicit `staleTime` or inherits the documented default (60s).
4. Invalidate by key after every mutation (`queryClient.invalidateQueries`).
5. Query and mutation logic lives in `use-*.ts` hooks, never inline in components.
6. Server Components render static shells and layout. They do not call the backend. If a page needs SEO data, prefetch with `HydrationBoundary` and record why in the PR.
7. Never copy query data into a global store or `useState`.
8. Keep `staleTime`, retry and polling intervals as named constants.

## Examples

### Query keys + hook
```ts
// src/features/memes/query-keys.ts
export const memeKeys = {
  all: ['memes'] as const,
  list: (filters: MemeFilters) => [...memeKeys.all, 'list', filters] as const,
  detail: (id: string) => [...memeKeys.all, 'detail', id] as const,
};

// src/features/memes/hooks/use-meme.ts
'use client';
export function useMeme(id: string) {
  return useQuery({ queryKey: memeKeys.detail(id), queryFn: () => getMemeById(id) });
}
```

### Invalidate after mutation
```ts
// src/features/memes/hooks/use-create-meme.ts
'use client';
export function useCreateMeme() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMeme,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memeKeys.all }),
  });
}
```

### No useEffect fetching
```tsx
// ❌ Bad
useEffect(() => { fetch('/api/backend/memes').then((r) => r.json()).then(setMemes); }, []);

// ✅ Good
const { data: memes, isPending, error } = useMemes(filters);
```
