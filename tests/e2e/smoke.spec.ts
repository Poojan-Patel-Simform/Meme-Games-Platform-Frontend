import { expect, test } from '@playwright/test';
import { NORMAL_USER, useFakeBackend } from './support/fake-backend';

test('home page renders for a signed-in user', async ({ page, context }) => {
  await useFakeBackend(page, context, { session: NORMAL_USER });
  await page.goto('/');
  await expect(page.getByRole('banner').getByText('Meme & Game Platform')).toBeVisible();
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
