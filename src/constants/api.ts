/** Same-origin path that `next.config.ts` rewrites to the backend API. */
export const API_PROXY_PATH = '/api/backend';

export const REQUEST_ID_HEADER = 'x-request-id';
export const RETRY_AFTER_HEADER = 'x-retry-after';

export const DEFAULT_TIMEOUT_MS = 10_000;
export const MAX_RETRIES = 3;
export const RETRY_BASE_DELAY_MS = 100;

export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const IDEMPOTENT_METHODS: readonly string[] = ['GET', 'PUT', 'DELETE'];
