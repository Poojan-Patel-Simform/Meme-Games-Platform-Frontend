# 09: Admin Users: list and search

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** An **Admin** can browse and search all **User**s in the **Admin Dashboard**.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] Users page in the admin shell with a paged table (limit, offset, total)
- [ ] Search by name or email using the backend search value, debounced
- [ ] Each row shows name, email, **Role**, **Verified Email** state and **Ban** state
- [ ] Loading, empty and error states handled
- [ ] The signed-in admin's own row is identifiable
- [ ] Tests cover paging, search and states with MSW
