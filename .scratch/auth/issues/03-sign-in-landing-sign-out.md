# 03: Sign in, land by role, sign out

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** A **User** can sign in with email and password and arrives in the right place for their **Role**. The app learns who is signed in from a single current-user query, protected layouts gate on it, and signing out clears everything. This is the tracer bullet for the whole auth flow; a signed-in user sees a minimal **Normal Site** shell.

**Blocked by:** 01, 02

**Status:** ready-for-agent

- [ ] Sign-in page with email, password and a "Remember me" checkbox (checked by default), validated by a schema
- [ ] Friendly messages for wrong credentials, **Ban**ned user and rate limit (with the wait time); never raw backend text
- [ ] Current-user query: a `401` resolves to "signed out" without redirecting; 60s stale time, refetch on focus, no retry
- [ ] Gate on the Normal Site layout shows a skeleton while identity loads and redirects the signed-out to sign-in
- [ ] `/auth/continue` applies the landing rule: admin to `/admin`, everyone else to a valid `next` or `/`
- [ ] `next` accepts only single-slash relative paths; hostile values (`//host`, schemes) are ignored; a non-admin `next` under `/admin` falls back to `/`
- [ ] Signed-in users who open auth pages are redirected by the same landing rule
- [ ] Sign-out clears the whole query cache and redirects to sign-in
- [ ] A `401` on any other call clears the cached identity and redirects once to sign-in with the current path as `next`
- [ ] Tests render the screens against MSW covering each case above
