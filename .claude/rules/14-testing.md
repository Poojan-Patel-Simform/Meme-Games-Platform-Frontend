---
paths:
  - "tests/**"
---

# Testing Rules

1. The only test runner is Playwright. There is no unit/component test setup (Vitest, MSW and Testing Library were removed).
2. E2E tests live in `tests/e2e/*.spec.ts`.
3. Cover critical user flows (auth, route guarding, CRUD) with e2e tests.
4. Query by role, label or text, not class or test-id.
5. Every bug fix includes an e2e test that reproduces the bug where a browser flow can show it.
6. Tests are independent: no shared mutable state, no order dependency.
7. Follow Arrange → Act → Assert. One behavior per test.
8. To add a unit test runner back, write an ADR first.

## Example

```ts
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('anonymous visit to / ends on sign-in', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in\?next=%2F$/);
});
```
