# 08: Account security

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** A signed-in **User** can change their password and see and manage their own **Session**s from an account security page.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Security page under the account area, behind the gate, available to both roles
- [ ] Change password: current and new password with validation; a wrong current password is reported clearly; success keeps this session and shows a toast
- [ ] Session list shows device, address and time, marks the current session, and can revoke one session or all other sessions
- [ ] The session list is a reusable component so admin tickets can use it
- [ ] Tests cover each action and error with MSW
