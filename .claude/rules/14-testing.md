---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "tests/**"
  - "src/**"
---

# Testing Rules

1. Unit and component tests use Vitest + Testing Library.
2. Mock HTTP with MSW. Never mock `fetch` by hand.
3. Cover critical user flows (auth, checkout, CRUD) with Playwright e2e tests.
4. Test schemas, services, actions, hooks and utils.
5. Test behavior, not implementation. Query by role, label or text, not class or test-id.
6. Unit test files sit next to the source (`*.test.ts(x)`). E2E lives in `tests/e2e/*.spec.ts`.
7. Enforce a minimum coverage of 80% on lines and branches.
8. Every bug fix includes a test that reproduces the bug.
9. Tests are independent: no shared mutable state, no order dependency.
10. Follow Arrange → Act → Assert. One behavior per test.

## Examples

### Schema test
```ts
// src/features/auth/schemas/register.schema.test.ts
import { describe, it, expect } from 'vitest';
import { registerSchema } from './register.schema';

describe('registerSchema', () => {
  it('accepts valid input', () => {
    const result = registerSchema.safeParse({ name: 'Ana', email: 'ana@example.com', password: 'secret123' });
    expect(result.success).toBe(true);
  });

  it('rejects short passwords', () => {
    const result = registerSchema.safeParse({ name: 'Ana', email: 'ana@example.com', password: '123' });
    expect(result.success).toBe(false);
  });
});
```

### Component test (by role, not class)
```tsx
// src/features/auth/components/register-form.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

it('shows a validation error for an invalid email', async () => {
  const user = userEvent.setup();
  render(<RegisterForm />);

  await user.type(screen.getByLabelText(/email/i), 'not-an-email');
  await user.click(screen.getByRole('button', { name: /create account/i }));

  expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();
});
```

```tsx
// ❌ Bad
container.querySelector('.btn-primary');
expect(component.state.isOpen).toBe(true);
```

### Service test with MSW
```ts
// tests/setup/handlers.ts
import { http, HttpResponse } from 'msw';
export const handlers = [
  http.get('*/users/:id', ({ params }) =>
    HttpResponse.json({ id: params.id, first_name: 'Ana', last_name: 'Lee', avatar_url: null, created_at: '2026-01-01T00:00:00Z' }),
  ),
];

// src/features/users/services/users.service.test.ts
it('maps the API DTO to a User', async () => {
  const user = await getUserById('u_1');
  expect(user).toMatchObject({ id: 'u_1', fullName: 'Ana Lee' });
});

it('throws ExternalServiceError on 500', async () => {
  server.use(http.get('*/users/:id', () => new HttpResponse(null, { status: 500 })));
  await expect(getUserById('u_1')).rejects.toBeInstanceOf(ExternalServiceError);
});
```

### E2E
```ts
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('user can sign in and see the dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('demo@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
```

### Coverage threshold
```ts
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup/vitest.setup.ts'],
    coverage: { provider: 'v8', thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 } },
  },
});
```
