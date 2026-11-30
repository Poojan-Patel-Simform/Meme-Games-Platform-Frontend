import type { BrowserContext, Page, Route } from '@playwright/test';

export type FakeUser = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
};

export type SignInFailure = {
  status: number;
  code: string;
  headers?: Record<string, string>;
};

export type FakeBackend = {
  /** The user the backend currently considers signed in; `null` means no session. */
  session: FakeUser | null;
  /** The account that a successful sign-in will start a session for. */
  account: FakeUser;
  /** When set, sign-in responds with this failure instead of succeeding. */
  signInFailure: SignInFailure | null;
  /** When set, sign-out responds with this status instead of succeeding. */
  signOutStatus: number | null;
  /** Delay in milliseconds before `/me` answers. */
  meDelayMs: number;
  signInBodies: unknown[];
};

export const NORMAL_USER: FakeUser = {
  id: 'u-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'user',
  emailVerified: true,
};

export const ADMIN_USER: FakeUser = {
  id: 'u-2',
  name: 'Grace Hopper',
  email: 'grace@example.com',
  role: 'admin',
  emailVerified: true,
};

const BACKEND_PREFIX = '/api/backend';
const SESSION_COOKIE_NAME = 'better-auth.session_token';
const APP_URL = 'http://localhost:3000';

type Reply = { status: number; body: unknown; headers?: Record<string, string> };

function json(route: Route, { status, body, headers }: Reply) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
    headers,
  });
}

async function handleMe(route: Route, backend: FakeBackend) {
  if (backend.meDelayMs > 0) await new Promise((resolve) => setTimeout(resolve, backend.meDelayMs));
  if (!backend.session) {
    return json(route, { status: 401, body: { statusCode: 401, message: 'Unauthorized' } });
  }
  return json(route, { status: 200, body: backend.session });
}

function handleSignIn(route: Route, backend: FakeBackend) {
  backend.signInBodies.push(route.request().postDataJSON());
  const failure = backend.signInFailure;
  if (failure) {
    const body = { code: failure.code, message: 'backend text' };
    return json(route, { status: failure.status, body, headers: failure.headers });
  }
  backend.session = backend.account;
  return json(route, { status: 200, body: { redirect: false, token: 't', user: backend.account } });
}

function handleSignOut(route: Route, backend: FakeBackend) {
  if (backend.signOutStatus) {
    return json(route, { status: backend.signOutStatus, body: { message: 'Unauthorized' } });
  }
  backend.session = null;
  return json(route, { status: 200, body: { success: true } });
}

function dispatch(route: Route, backend: FakeBackend) {
  const { pathname } = new URL(route.request().url());
  const path = pathname.slice(BACKEND_PREFIX.length);
  if (path === '/me') return handleMe(route, backend);
  if (path === '/api/auth/sign-in/email') return handleSignIn(route, backend);
  if (path === '/api/auth/sign-out') return handleSignOut(route, backend);
  return json(route, { status: 404, body: { message: `unmocked ${path}` } });
}

/**
 * Fakes the backend at the HTTP layer and plants a session cookie so the proxy lets pages
 * through, as a browser holding a stale or real cookie would.
 */
export async function useFakeBackend(
  page: Page,
  context: BrowserContext,
  overrides: Partial<FakeBackend> = {},
): Promise<FakeBackend> {
  const backend: FakeBackend = {
    session: null,
    account: NORMAL_USER,
    signInFailure: null,
    signOutStatus: null,
    meDelayMs: 0,
    signInBodies: [],
    ...overrides,
  };
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'e2e', url: APP_URL }]);
  await page.route(`**${BACKEND_PREFIX}/**`, (route) => dispatch(route, backend));
  return backend;
}
