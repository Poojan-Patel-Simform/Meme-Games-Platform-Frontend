# Two-layer route guarding: optimistic proxy redirect plus client role gate

The whole app sits behind sign-in. `proxy.ts` redirects any request without a session cookie to `/sign-in?next=…`, except for a short allow-list of auth pages. Inside the app, a client `AuthGate` reads `useCurrentUser()` (`GET /me`) and enforces the role: `/admin/*` is admin-only, the Normal Site accepts any signed-in role. The backend is the only real enforcement; both layers are UX.

The frontend can't read the `httpOnly` session cookie, and the role isn't in it, so neither layer can verify anything on its own. The proxy checks only that the cookie exists, which stops anonymous visitors cheaply and keeps pages prerenderable under Cache Components/PPR (ADR-0001). The gate renders a skeleton until `/me` resolves, so protected content is never shown on a guess.

## Considered options

- **Server Components call `/me` and gate server-side** — makes every page dynamic, defeats PPR, and ADR-0002 already moves data fetching to the client.
- **Decode or verify the session in `proxy.ts`** — turns the proxy into a security boundary and couples the frontend to the backend's session format; contradicts the rule that the proxy only redirects.
- **Cookie-presence redirect plus client role gate** — chosen.

## Consequences

- A forged or expired cookie passes the proxy; the first `/me` or API call returns `401` and the central handler sends the user to `/sign-in`.
- An admin-only page can flash its skeleton for a non-admin until `/me` resolves; no admin data is exposed, because admin APIs return `403`.
- The session cookie name is configuration (`AUTH_SESSION_COOKIE_NAME`), matching both the plain and `__Secure-` variants.
- Role changes take effect on the next `/me` refetch (60s `staleTime`, refetch on focus) or the first `403`.
