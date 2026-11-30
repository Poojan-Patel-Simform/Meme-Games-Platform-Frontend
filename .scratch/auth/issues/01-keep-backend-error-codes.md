# 01: Keep backend error codes in the shared error conversion

**Parent:** Auth flow and Admin Dashboard (`.scratch/auth/spec.md`)

**What to build:** When a backend call fails, the app keeps the backend's error code and the retry-after wait instead of collapsing everything into a generic upstream error, so later screens can show precise, friendly messages. Both Better Auth (`code`, `message`) and Nest (`statusCode`, `message`) bodies are understood. Raw backend messages are never exposed to users.

**Blocked by:** None (can start immediately)

**Status:** in-progress

- [x] A failed response's backend `code` is available on the resulting error
- [x] The `x-retry-after` header is available on the error as seconds
- [x] `429` maps to the rate-limited error code; `422` maps to a validation/conflict error rather than an upstream error
- [x] Both Better Auth and Nest error bodies are parsed; an unparseable body still yields a generic error
- [x] Existing `401`/`403`/`404` mappings and retry behaviour are unchanged
- [ ] Tests cover each mapping through the HTTP client with MSW

## Comments

Implemented, but untested: Vitest and MSW were removed from the repo, and Playwright is now the only runner (`.claude/rules/14-testing.md`). Error-code mapping has no browser flow yet. Add e2e coverage once the sign-in screens (ticket 03) show these codes.
