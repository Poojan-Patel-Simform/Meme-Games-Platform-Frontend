# 11: Admin Users: ban and unban

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An **Admin** can **Ban** a **User** with an optional reason and optional expiry, and lift the ban later.

**Blocked by:** 10

**Status:** ready-for-agent

- [ ] Ban dialog with optional reason and an optional duration (sent as seconds), behind the confirmation pattern
- [ ] Unban action with confirmation
- [ ] Both disabled on the admin's own row
- [ ] The row shows ban state, reason and expiry after the action
- [ ] Backend refusals are shown as friendly messages
- [ ] Tests cover ban with and without reason and expiry, unban, own-row disabling and refusal with MSW
