# 07: Google sign-in

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** A **User** can sign in with Google and arrives in the same place as with a password, according to their **Role**. A failed or cancelled attempt shows a clear page.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] "Continue with Google" button on sign-in (and sign-up) requests the provider URL and navigates the browser to it
- [ ] Success callback is `/auth/continue`, preserving a valid `next`
- [ ] Error callback `/sign-in-error` shows a friendly message and a link back to sign-in
- [ ] Button shows a pending state and handles a failed start request with a friendly error
- [ ] Tests cover the start request and the error page with MSW
