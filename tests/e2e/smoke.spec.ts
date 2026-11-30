import { expect, test } from '@playwright/test';

test('home page renders for a visitor holding a session cookie', async ({ page, context }) => {
  await context.addCookies([
    { name: 'better-auth.session_token', value: 'e2e', url: 'http://localhost:3000' },
  ]);
  await page.goto('/');
  await expect(page.getByText('Meme & Game Platform')).toBeVisible();
});

test('health endpoint reports ok', async ({ request }) => {
  const response = await request.get('/api/v1/health');
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('responses carry a request id and security headers', async ({ request }) => {
  const response = await request.get('/api/v1/health');
  expect(response.headers()['x-request-id']).toBeTruthy();
  expect(response.headers()['x-frame-options']).toBe('DENY');
});
