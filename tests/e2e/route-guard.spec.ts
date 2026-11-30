import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';

const SESSION_COOKIE = 'better-auth.session_token=e2e';
const SECURE_SESSION_COOKIE = `__Secure-${SESSION_COOKIE}`;

type Visit = { path: string; cookie?: string; requestId?: string };

test.describe('route guard', () => {
  function visit(
    request: APIRequestContext,
    { path, cookie, requestId }: Visit,
  ): Promise<APIResponse> {
    const headers: Record<string, string> = {};
    if (cookie) headers.cookie = cookie;
    if (requestId) headers['x-request-id'] = requestId;
    return request.get(path, { headers, maxRedirects: 0 });
  }

  test('anonymous visit to / ends on sign-in with the original path in next', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/sign-in\?next=%2F$/);
  });

  test('redirects an anonymous request with the path and query encoded in next', async ({
    request,
  }) => {
    const response = await visit(request, { path: '/memes/top?page=2' });
    expect(response.status()).toBe(307);
    const location = new URL(response.headers().location ?? '', 'http://localhost');
    expect(location.pathname).toBe('/sign-in');
    expect(location.searchParams.get('next')).toBe('/memes/top?page=2');
  });

  for (const cookie of [SESSION_COOKIE, SECURE_SESSION_COOKIE]) {
    test(`lets a request with the ${cookie.split('=')[0]} cookie through`, async ({ request }) => {
      const response = await visit(request, { path: '/', cookie });
      expect(response.status()).toBe(200);
    });
  }

  for (const path of [
    '/sign-in',
    '/sign-up',
    '/forgot-password',
    '/reset-password?token=t',
    '/verify-email',
    '/sign-in-error?error=access_denied',
    '/api/v1/health',
  ]) {
    test(`lets an anonymous visitor reach ${path}`, async ({ request }) => {
      const response = await visit(request, { path });
      expect(response.headers().location ?? '').not.toContain('/sign-in?next=');
    });
  }

  test('does not treat a lookalike path as public', async ({ request }) => {
    const response = await visit(request, { path: '/sign-in-evil' });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain('/sign-in?next=');
  });

  test('keeps an incoming request id on a pass-through response', async ({ request }) => {
    const response = await visit(request, {
      path: '/',
      cookie: SESSION_COOKIE,
      requestId: 'req-1',
    });
    expect(response.headers()['x-request-id']).toBe('req-1');
  });

  test('keeps an incoming request id on the sign-in redirect', async ({ request }) => {
    const response = await visit(request, { path: '/', requestId: 'req-2' });
    expect(response.headers()['x-request-id']).toBe('req-2');
  });

  test('sets a request id when none is sent', async ({ request }) => {
    const response = await visit(request, { path: '/' });
    expect(response.headers()['x-request-id']).toBeTruthy();
  });
});
