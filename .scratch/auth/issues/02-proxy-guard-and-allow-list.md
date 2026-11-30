# 02: Proxy guard and allow-list

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An anonymous visitor who opens any page other than the public auth pages is redirected to `/sign-in?next=<original path>`. The check is cookie presence only (ADR-0003). The session cookie name is a validated environment setting, matching both the plain and `__Secure-` variants. Request-ID behaviour is unchanged.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] A validated env setting holds the session cookie name, defaulting to Better Auth's name, and is documented in `.env.example`
- [x] Public allow-list: `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/verify-email`, `/sign-in-error`; framework internals and `/api/v1/*` and `/api/backend/*` pass through
- [x] A request with the cookie (plain or `__Secure-`) passes; without it redirects with a correctly encoded `next`
- [x] Request ID header is still set on requests and responses
- [x] Unit tests of the proxy as a pure function cover each case
- [x] One Playwright case: anonymous visit to `/` ends on `/sign-in?next=/`
