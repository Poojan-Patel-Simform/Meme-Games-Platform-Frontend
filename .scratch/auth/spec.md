Labels: ready-for-agent
Status: open

# Auth flow and Admin Dashboard

## Problem Statement

The platform has no sign-in. Everyone needs an account to use it, and there are two kinds of **User**: **Normal Users** who use the **Normal Site**, and **Admins** who also need a separate **Admin Dashboard** to manage the platform. The backend owns sessions through an `httpOnly` cookie and exposes Better Auth endpoints (see `plan.md`), but the frontend cannot read the cookie or the **Role**, so it needs a safe, consistent way to know who is signed in, keep anonymous visitors out, keep non-admins out of `/admin`, and handle the failure paths (unverified email, **Ban**, expired or revoked **Session**, rate limits) without leaking backend internals.

## Solution

The whole app sits behind sign-in. An anonymous visitor is redirected to `/sign-in` and can reach only the auth pages. After sign-in, an **Admin** lands on the **Admin Dashboard** (`/admin`) and everyone else on the **Normal Site**. Admins can switch between the two. The frontend learns the current **User** and **Role** from a single `GET /me` query and gates the UI on it, while the backend stays the only real enforcement (ADR-0003). The Admin Dashboard starts with a Users area: list and search, change **Role**, **Ban**/unban, and view or revoke **Sessions**.

## User Stories

1. As a visitor, I want to sign up with name, email and password, so that I can get an account.
2. As a visitor, I want clear validation messages for a bad email or a password under 8 characters, so that I can fix the form before submitting.
3. As a visitor, I want to be told when my email is already registered, so that I know to sign in instead.
4. As a new user, I want to be sent to a "check your inbox" screen after sign-up, so that I know I must verify my email.
5. As a new user, I want to resend the verification email, so that I can recover if it did not arrive.
6. As a new user, I want the resend button to respect the rate limit and show how long to wait, so that I am not stuck in a retry loop.
7. As a new user, I want the verification link to bring me to the sign-in page with an "Email verified, please sign in" banner, so that I know it worked.
8. As a user with an unverified email, I want a failed sign-in to take me to the verify screen with my email prefilled, so that I can resend the link in one step.
9. As a user, I want to sign in with email and password, so that I can reach the platform.
10. As a user, I want a "Remember me" option, checked by default, so that I choose between a long and a session-length sign-in.
11. As a user, I want a generic "wrong email or password" message, so that the form does not reveal which part was wrong.
12. As a banned user, I want to be told my account is blocked when I try to sign in, so that I understand why I cannot get in.
13. As a user, I want to be told when I have made too many attempts and for how long to wait, so that I know when to retry.
14. As a user, I want to sign in with Google, so that I do not need another password.
15. As a user who cancels or fails Google sign-in, I want to see a clear error page with a way back to sign-in, so that I am not stranded.
16. As a user, I want to be returned to the page I originally tried to open after signing in, so that I do not lose my place.
17. As a visitor, I want a malicious or off-site `next` value to be ignored, so that sign-in cannot be used to redirect me elsewhere.
18. As an admin, I want to land on the Admin Dashboard after a plain sign-in, so that I start where I work.
19. As an admin, I want a valid `next` path honoured over the default landing, so that deep links still work.
20. As a normal user, I want to land on the Normal Site after sign-in, so that I start using the platform.
21. As a signed-in user, I want the auth pages to redirect me away, so that I do not see sign-in forms while signed in.
22. As an anonymous visitor, I want every non-auth page to send me to sign-in, so that the app is private.
23. As a user who forgot my password, I want to request a reset link, so that I can regain access.
24. As a user, I want the same confirmation message whether or not the email exists, so that accounts cannot be probed.
25. As a user following a reset link, I want to set a new password, so that I can sign in again.
26. As a user with an invalid or expired reset link, I want a clear message and a way to request a new one, so that I can recover.
27. As a user who reset my password, I want to be sent to sign-in with a "password updated" banner, so that I know all my sessions were ended.
28. As a signed-in user, I want to change my password by entering the current one, so that I can keep my account secure.
29. As a signed-in user, I want a wrong current password to be reported clearly, so that I can correct it.
30. As a signed-in user, I want to stay signed in on this device after changing my password, so that I am not interrupted, while my other devices are signed out.
31. As a signed-in user, I want to see my active sessions with device and time, so that I can spot ones I do not recognise.
32. As a signed-in user, I want to revoke a single session or all other sessions, so that I can secure my account.
33. As a signed-in user, I want to sign out, so that I can end my session on a shared device.
34. As a signed-in user, I want sign-out to clear all cached data in the browser, so that the next person on the device sees nothing of mine.
35. As a signed-in user whose session expires or is revoked mid-use, I want to be sent to sign-in once with my place remembered, so that I can continue after signing in.
36. As a banned user who is already signed in, I want to be signed out on my next action, so that the ban takes effect.
37. As a normal user, I want `/admin` to send me back to the Normal Site, so that I am not shown screens I cannot use.
38. As an admin, I want to use the Normal Site too, so that I can see what users see.
39. As an admin, I want a "View site" link in the dashboard and an "Admin dashboard" link in the Normal Site, so that I can switch easily.
40. As a normal user, I want no "Admin dashboard" link anywhere, so that the UI does not tease access I lack.
41. As an admin who is demoted, I want to be removed from `/admin` on my next refresh or action, so that the change takes effect without a manual sign-out.
42. As an admin, I want to list users with paging, so that I can browse the whole user base.
43. As an admin, I want to search users by name or email, so that I can find one quickly.
44. As an admin, I want to see each user's role, email-verified state and ban state, so that I can assess accounts at a glance.
45. As an admin, I want to promote a user to admin or demote one to user, so that I can manage who has access.
46. As an admin, I want to ban a user with an optional reason and optional expiry, so that I can block abuse temporarily or permanently.
47. As an admin, I want to unban a user, so that I can restore access.
48. As an admin, I want to view a user's sessions, so that I can see where they are signed in.
49. As an admin, I want to revoke one session or all sessions of a user, so that I can force them out.
50. As an admin, I want ban, role change and revoke-all disabled on my own row, so that I cannot lock myself out by accident.
51. As an admin, I want a clear error if the backend refuses an action (for example removing the last admin), so that I understand why it failed.
52. As an admin, I want a destructive action (ban, revoke all, demote) to ask for confirmation, so that I do not do it by mistake.
53. As an admin, I want the dashboard shell to have a navigation list that new areas can be added to, so that memes and games management can be added later.
54. As any user, I want friendly error messages and never raw backend text or stack traces, so that failures are understandable and safe.
55. As any user, I want loading skeletons while my identity is checked, so that I never see protected content before access is confirmed.
56. As a keyboard or screen-reader user, I want auth forms with labelled fields, announced errors and logical focus order, so that I can use them.

## Implementation Decisions

- **Domain language** follows `GLOSSARY.md`: User, Role, Admin, Normal User, Admin Dashboard, Normal Site, Session, Ban, Verified Email.
- **Two features**: an `auth` feature (screens, current-user query, mutations, service, schemas, gate, `next` sanitiser, error-copy table) and an `admin` feature (Users area, ban and role dialogs, session list, nav config). `admin` consumes `auth` only through its public index (rule 5).
- **Routing**: route groups for public auth pages, the Normal Site (accepts any role) and the Admin Dashboard (`/admin/*`, admin only), plus a client landing route `/auth/continue`.
- **Public allow-list**: `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/verify-email`, `/sign-in-error`, plus framework internals and our `/api/v1/*` and `/api/backend/*` routes. Everything else requires a session.
- **Edge hook**: the proxy keeps its request-ID duty and additionally redirects cookie-less requests to `/sign-in?next=<path>`. It checks cookie presence only and matches both the plain and `__Secure-` cookie names. The cookie name is a validated env setting defaulting to Better Auth's name. It is not a security boundary (ADR-0003).
- **Current user**: one query is the only source of identity and role. A `401` resolves it to "signed out" and never redirects by itself. It has a 60-second stale time, refetches on window focus (overriding the global default) and does not retry.
- **Gate**: a client gate in the protected layouts shows a skeleton while identity loads, redirects the signed-out to sign-in, and sends non-admins who reach `/admin/*` to the Normal Site.
- **Landing rule** (one place): after any successful sign-in, an admin goes to the admin dashboard and everyone else to the Normal Site, unless a valid `next` is present. Email/password and Google both go through `/auth/continue`. Auth pages redirect signed-in users using the same rule.
- **`next` safety**: accepted only if it is a relative path starting with a single `/` (not `//`, no scheme). Otherwise ignored. A non-admin whose `next` is under `/admin` falls back to the Normal Site.
- **Central failure handling**: a `401` on any call other than the current-user query clears the cached identity and redirects once to sign-in with the current path as `next`. A `403` on an admin call sends the user to the Normal Site with a "no access" toast. No special banned-user handling is needed, because the backend revokes sessions on ban.
- **Sign-out**: calls the sign-out endpoint, clears the entire query cache and redirects to sign-in.
- **Error mapping**: the shared HTTP error conversion keeps the backend error code and the retry-after header on the error, and maps `429` to rate-limited and `422` appropriately. Both Better Auth (`code`, `message`) and Nest (`statusCode`, `message`) bodies are understood. The auth feature owns a table from backend code to user-facing copy (invalid credentials, email not verified, banned, already exists, invalid token, invalid password, rate limited). Raw backend messages are never shown.
- **Verification flow**: sign-up and resend-verification send a callback URL of the sign-in page with a `verified` marker, which shows an "Email verified" banner. This depends on the backend honouring a per-request callback URL; if it does not, a small backend change is required. Sign-up success and an unverified sign-in both go to `/verify-email?email=…` (display only), which offers resend with a cooldown taken from the retry-after value.
- **Remember me**: a checkbox, checked by default, sent as the remember-me flag on sign-in.
- **Password flows**: reset password ends all sessions, so the user is sent to sign-in with a "password updated" banner. Change password signs out other sessions only; the current tab stays signed in and shows a success toast. Minimum password length is 8, validated client-side by schema and re-validated by the backend.
- **Account area**: a security page with change password and the session list (list, revoke one, revoke others), reusing the session list component used by admin.
- **Admin Users area** consumes: list users (limit, offset, search value), set role, ban (reason, expiry in seconds), unban, list user sessions, revoke one session, revoke all sessions. Actions that remove access (ban, revoke all, demote) ask for confirmation. Own-row actions for ban, role change and revoke-all are disabled; the "last admin" rule stays on the backend and its error is shown.
- **Admin shell** has a navigation configuration so new areas (memes, games, moderation) are added as one entry plus a feature. Disabled backend endpoints (remove-user, create-user, set-user-password, impersonation) are not surfaced.
- **Google sign-in**: the service requests the provider URL, then navigates the browser to it. The success callback is `/auth/continue`; the error callback is `/sign-in-error`.
- **Conventions**: forms use Zod schemas and the project's forms rules; mutations throw `AppError`; client errors go through `reportClientError`; no tokens or user data in `localStorage`; no `process.env` outside `env.ts`.
- **Docs**: `GLOSSARY.md` and ADR-0003 already exist and are part of this change.

## Testing Decisions

- A good test drives the app the way a person does (types, clicks, navigates) and asserts on what they see or where they end up. It never asserts on hook internals, cache keys or component state.
- **Main seam**: render real screens and layouts inside the real providers, with the backend faked at HTTP by MSW using the contracts in `plan.md`. Only `next/navigation` is mocked. Cover: sign-up, sign-in (success, wrong password, unverified, banned, rate limited with retry-after), Google start, `/auth/continue` landing for admin and user, `next` handling including hostile values, verify-email resend and cooldown, forgot and reset password (including invalid token), change password, session list and revoke, sign-out clearing the cache, the gate for signed-out, user and admin, mid-use `401` redirect (once), admin `403` handling, and the admin Users area (list, search, role change, ban with reason and expiry, unban, sessions, revoke, own-row disabling, confirmation, backend refusal).
- **Second seam**: `proxy()` as a pure function with constructed requests. Cover the allow-list, no cookie, plain and `__Secure-` cookies, `next` encoding, internal and API paths passing through, and request-ID behaviour unchanged.
- **e2e**: one Playwright case, an anonymous visit to `/` ends on `/sign-in?next=/`. No backend-dependent e2e.
- **Prior art**: `src/lib/api-client.test.ts` (MSW with `server.use`, error-class assertions), `tests/setup/` handlers and server, `tests/e2e/smoke.spec.ts`. Coverage thresholds (80%) apply to features and lib.
- The shared error-conversion change is covered through the main seam, plus the existing `errors` and `api-client` tests updated for the new codes.

## Out of Scope

- Admin areas for memes, games and moderation (no APIs yet); the shell only leaves room for them.
- Creating or deleting users, setting another user's password and impersonation (disabled on the backend).
- Account deletion, profile or avatar editing, two-factor auth and other social providers.
- Server-side session checks in Server Components, and decoding the session in the proxy (ADR-0003).
- Any backend change beyond confirming `callbackURL` support for the verification link.
- Internationalisation of auth copy.

## Further Notes

- Backend facts confirmed in conversation: banning revokes the user's sessions (tested); reset-password revokes all sessions; change-password signs out other sessions; the verify-email link redirects to `/` and does not sign the user in.
- Current gaps found in the code: the shared error conversion drops backend error codes and retry-after, and the global query default disables refetch on focus; both are handled in the decisions above.
- The cookie name is the one environment-specific unknown; confirm it against the deployed backend when setting `AUTH_SESSION_COOKIE_NAME`.
- Relevant docs: `GLOSSARY.md`, `docs/adr/0001-static-csp-over-nonce.md`, `docs/adr/0002-client-side-fetching-behind-same-origin-proxy.md`, `docs/adr/0003-two-layer-route-guarding.md`, `plan.md`.
