# 06: Forgot and reset password

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** A **User** who forgot their password can request a reset link, follow it, set a new password, and sign in again.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Forgot-password form shows the same confirmation whether or not the email exists
- [ ] Reset screen reads the token from the URL and takes a new password (at least 8) with schema validation
- [ ] An invalid or expired token (including the error marker on the link) shows a clear message and a way to request a new link
- [ ] Success redirects to sign-in with a "password updated" banner
- [ ] Rate-limit responses show the wait time
- [ ] Tests cover each path with MSW
