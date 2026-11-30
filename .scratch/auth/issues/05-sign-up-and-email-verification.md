# 05: Sign up and email verification

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** A visitor can create an account, is told to verify their email, can resend the link, and sees a confirmation when they come back from the emailed link. A sign-in attempt with an unverified email lands on the same verify screen.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Sign-up form (name, email, password of at least 8) with schema validation and field messages
- [ ] "Email already registered" is shown clearly
- [ ] Success goes to `/verify-email?email=…` ("check your inbox"); the email is for display only
- [ ] Resend button calls the resend endpoint and respects the rate-limit wait, showing the remaining time
- [ ] Sign-up and resend send a callback URL pointing to sign-in with a `verified` marker, which shows an "Email verified, please sign in" banner
- [ ] A sign-in that fails as unverified goes to the verify screen with the email prefilled
- [ ] Tests cover each path with MSW; note in the ticket if the backend must be changed to honour the callback URL
