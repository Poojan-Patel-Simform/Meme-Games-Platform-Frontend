import { expect, test, type Page } from '@playwright/test';
import { ADMIN_USER, NORMAL_USER, useFakeBackend } from './support/fake-backend';

async function signIn(page: Page) {
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Password').fill('correct-horse');
  await page.getByRole('button', { name: 'Sign in' }).click();
}

const STALE_AFTER_MS = 61_000;

function formAlert(page: Page) {
  return page.getByRole('main').getByRole('alert');
}

test.describe('sign-in errors', () => {
  test('shows a friendly message for wrong credentials, never backend text', async ({
    page,
    context,
  }) => {
    await useFakeBackend(page, context, {
      signInFailure: { status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' },
    });
    await page.goto('/sign-in');
    await signIn(page);
    await expect(formAlert(page)).toHaveText('Wrong email or password.');
    await expect(page.getByText('backend text')).toHaveCount(0);
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test('tells a banned user their account is blocked', async ({ page, context }) => {
    await useFakeBackend(page, context, { signInFailure: { status: 403, code: 'BANNED_USER' } });
    await page.goto('/sign-in');
    await signIn(page);
    await expect(formAlert(page)).toHaveText('Your account has been blocked.');
  });

  test('tells a rate-limited user how long to wait', async ({ page, context }) => {
    await useFakeBackend(page, context, {
      signInFailure: { status: 429, code: 'RATE_LIMIT', headers: { 'x-retry-after': '42' } },
    });
    await page.goto('/sign-in');
    await signIn(page);
    await expect(formAlert(page)).toHaveText('Too many attempts. Try again in 42 seconds.');
  });

  test('validates the form before calling the backend', async ({ page, context }) => {
    const backend = await useFakeBackend(page, context);
    await page.goto('/sign-in');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter a valid email')).toBeVisible();
    await expect(page.getByText('Enter your password')).toBeVisible();
    expect(backend.signInBodies).toHaveLength(0);
  });

  test('sends remember me, checked by default', async ({ page, context }) => {
    const backend = await useFakeBackend(page, context);
    await page.goto('/sign-in');
    await expect(page.getByLabel('Remember me')).toBeChecked();
    await signIn(page);
    await expect(page).toHaveURL(/\/$/);
    expect(backend.signInBodies).toEqual([
      { email: 'ada@example.com', password: 'correct-horse', rememberMe: true },
    ]);
  });

  test('sends remember me as false when unchecked', async ({ page, context }) => {
    const backend = await useFakeBackend(page, context);
    await page.goto('/sign-in');
    await page.waitForLoadState('networkidle');
    await page.getByLabel('Remember me').uncheck();
    await signIn(page);
    await expect(page).toHaveURL(/\/$/);
    expect(backend.signInBodies).toMatchObject([{ rememberMe: false }]);
  });
});

test.describe('landing by role', () => {
  test('a normal user lands on the site after signing in', async ({ page, context }) => {
    await useFakeBackend(page, context, { account: NORMAL_USER });
    await page.goto('/sign-in');
    await signIn(page);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
  });

  test('an admin lands on the admin dashboard', async ({ page, context }) => {
    await useFakeBackend(page, context, { account: ADMIN_USER });
    await page.goto('/sign-in');
    await signIn(page);
    await expect(page).toHaveURL(/\/admin$/);
  });

  test('a valid next path is honoured', async ({ page, context }) => {
    await useFakeBackend(page, context);
    await page.goto('/sign-in?next=%2Fmemes%2Ftop%3Fpage%3D2');
    await signIn(page);
    await expect(page).toHaveURL(/\/memes\/top\?page=2$/);
  });

  test('an admin honours a next path under /admin', async ({ page, context }) => {
    await useFakeBackend(page, context, { account: ADMIN_USER });
    await page.goto('/sign-in?next=%2Fadmin%2Fusers');
    await signIn(page);
    await expect(page).toHaveURL(/\/admin\/users$/);
  });

  test('a non-admin next under /admin falls back to the site', async ({ page, context }) => {
    await useFakeBackend(page, context);
    await page.goto('/sign-in?next=%2Fadmin%2Fusers');
    await signIn(page);
    await expect(page).toHaveURL(/\/$/);
  });

  for (const hostile of [
    '//evil.test',
    'https://evil.test/x',
    '/\\evil.test',
    'javascript:alert(1)',
  ]) {
    test(`ignores hostile next ${hostile}`, async ({ page, context }) => {
      await useFakeBackend(page, context);
      await page.goto(`/sign-in?next=${encodeURIComponent(hostile)}`);
      await signIn(page);
      await expect(page).toHaveURL('http://localhost:3000/');
    });
  }

  test('/auth/continue sends an admin to /admin', async ({ page, context }) => {
    await useFakeBackend(page, context, { session: ADMIN_USER });
    await page.goto('/auth/continue');
    await expect(page).toHaveURL(/\/admin$/);
  });

  test('/auth/continue sends a normal user to a valid next', async ({ page, context }) => {
    await useFakeBackend(page, context, { session: NORMAL_USER });
    await page.goto('/auth/continue?next=%2Fmemes');
    await expect(page).toHaveURL(/\/memes$/);
  });

  test('/auth/continue sends a normal user home without next', async ({ page, context }) => {
    await useFakeBackend(page, context, { session: NORMAL_USER });
    await page.goto('/auth/continue');
    await expect(page).toHaveURL(/\/$/);
  });

  test('/auth/continue sends the signed-out to sign-in', async ({ page, context }) => {
    await useFakeBackend(page, context, { session: null });
    await page.goto('/auth/continue?next=%2Fmemes');
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fmemes$/);
  });

  test('a signed-in user opening sign-in is redirected by the landing rule', async ({
    page,
    context,
  }) => {
    await useFakeBackend(page, context, { session: ADMIN_USER });
    await page.goto('/sign-in');
    await expect(page).toHaveURL(/\/admin$/);
  });
});

test.describe('gate', () => {
  test('shows a skeleton, never the site, while identity loads', async ({ page, context }) => {
    await useFakeBackend(page, context, { session: NORMAL_USER, meDelayMs: 800 });
    await page.goto('/');
    await expect(page.getByRole('status', { name: 'Loading' })).toBeVisible();
    await expect(page.getByText('Ada Lovelace')).toHaveCount(0);
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
  });

  test('redirects a signed-out visitor holding a stale cookie to sign-in', async ({
    page,
    context,
  }) => {
    await useFakeBackend(page, context, { session: null });
    await page.goto('/');
    await expect(page).toHaveURL(/\/sign-in\?next=%2F$/);
  });

  test('sends the user to sign-in when the session ends while the tab is open', async ({
    page,
    context,
  }) => {
    await page.clock.install();
    const backend = await useFakeBackend(page, context, { session: NORMAL_USER });
    await page.goto('/');
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
    backend.session = null;
    await page.clock.fastForward(STALE_AFTER_MS);
    await page.evaluate(() =>
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true })),
    );
    await expect(page).toHaveURL(/\/sign-in\?next=%2F$/);
  });
});

test.describe('sign-out', () => {
  test('returns to sign-in and leaves nothing of the previous user cached', async ({
    page,
    context,
  }) => {
    const backend = await useFakeBackend(page, context, { session: NORMAL_USER });
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    backend.account = ADMIN_USER;
    backend.session = null;
    await signIn(page);
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/');
    await expect(page.getByText('Grace Hopper')).toBeVisible();
    await expect(page.getByText('Ada Lovelace')).toHaveCount(0);
  });

  test('a 401 from another call redirects to sign-in once, remembering the page', async ({
    page,
    context,
  }) => {
    await useFakeBackend(page, context, { session: NORMAL_USER, signOutStatus: 401 });
    const signInNavigations: string[] = [];
    page.on('framenavigated', (frame) => {
      if (frame.url().includes('/sign-in')) signInNavigations.push(frame.url());
    });
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in\?next=%2F$/);
    expect(signInNavigations).toHaveLength(1);
  });
});
