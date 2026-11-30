# 04: Admin shell and site switching

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An **Admin** reaches a separate **Admin Dashboard** under `/admin`, with its own shell and a navigation list that new areas can be added to. Admins can move between the dashboard and the **Normal Site**; **Normal Users** never see or reach the dashboard.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] The admin layout admits only admins; signed-out users go to sign-in, non-admins go to the Normal Site
- [ ] Admin shell with a navigation configuration; Users is the only entry for now
- [ ] "View site" link in the dashboard to `/`; "Admin dashboard" link in the Normal Site shown only when role is admin
- [ ] A `403` from an admin call sends the user to the Normal Site with a "no access" toast
- [ ] A demoted admin is removed from `/admin` on the next refetch or first `403`
- [ ] Tests cover admin, normal user and signed-out access to `/admin`, link visibility, and the `403` path
