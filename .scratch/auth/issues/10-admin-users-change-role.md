# 10: Admin Users: change role

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An **Admin** can promote a **User** to admin or demote an admin to user. This ticket also establishes the confirmation and own-row protection pattern the other admin actions reuse.

**Blocked by:** 09

**Status:** ready-for-agent

- [ ] Role change action on each row with a confirmation dialog stating the effect
- [ ] The action is disabled on the admin's own row
- [ ] The table updates after success; the backend's refusal (for example removing the last admin) is shown as a friendly message
- [ ] The confirm dialog and own-row disabling are reusable for ban and session actions
- [ ] Tests cover promote, demote, own-row disabling, cancel and backend refusal with MSW
