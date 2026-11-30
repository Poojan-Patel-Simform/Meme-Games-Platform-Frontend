# 12: Admin Users: sessions

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An **Admin** can see where a **User** is signed in and force them out of one **Session** or all of them.

**Blocked by:** 08, 09

**Status:** ready-for-agent

- [ ] Per-user sessions view (drawer or page) using the shared session list component
- [ ] Revoke one session and revoke all sessions, both behind the confirmation pattern
- [ ] "Revoke all" is disabled on the admin's own row
- [ ] The list refreshes after each revoke; backend refusals are shown as friendly messages
- [ ] Tests cover listing, revoke one, revoke all and own-row disabling with MSW
