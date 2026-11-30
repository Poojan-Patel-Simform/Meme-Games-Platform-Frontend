# Client-side data fetching with react-query behind a same-origin proxy

All backend data is fetched in the browser with TanStack Query. The browser calls `/api/backend/*`, which `next.config.ts` rewrites to `API_BASE_URL`. Auth is the backend's `httpOnly` session cookie; the frontend never holds tokens. There are no Server Actions and no database layer in this repo.

The backend is a separate service that owns all data, so the frontend has nothing to query server-side and no secret to hide. A same-origin proxy avoids CORS and keeps the session cookie first-party and `SameSite=Lax`.

## Considered options

- **Server Components fetching with a server-only API client and a bearer token** — better for SEO and first paint, but needs the frontend to hold a token and re-implement the backend's session handling.
- **Direct browser calls to the backend domain** — needs CORS and cookie-domain configuration on the backend.
- **react-query via same-origin proxy** — chosen.

## Consequences

- Backend data is not in the initial HTML. Pages that need SEO can later prefetch and hydrate on the server without changing the client code.
- `apiClient` is isomorphic and holds no secrets. `API_BASE_URL` is server-only and used only by the rewrite.
- Mutations use `useMutation` and throw `AppError`; `ActionResult` is not used.
