import { RETRY_AFTER_HEADER } from '@/constants/api';
import type { AppErrorOptions, BackendErrorDetails, ErrorCode } from '@/types/errors';

/** Base class for every error the app raises on purpose. */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly status: number;
  /** The error code the backend sent (e.g. `INVALID_EMAIL_OR_PASSWORD`), if any. */
  public readonly backendCode: string | undefined;
  /** Seconds to wait before retrying, from the `x-retry-after` header, if sent. */
  public readonly retryAfterSeconds: number | undefined;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = new.target.name;
    this.code = options.code ?? 'INTERNAL_ERROR';
    this.status = options.status ?? 500;
    this.backendCode = options.backendCode;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Invalid input',
    public readonly fieldErrors?: Record<string, string[] | undefined>,
    details: BackendErrorDetails = {},
  ) {
    super(message, { ...details, code: 'VALIDATION_ERROR', status: 422 });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Please sign in', details: BackendErrorDetails = {}) {
    super(message, { ...details, code: 'UNAUTHORIZED', status: 401 });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have access', details: BackendErrorDetails = {}) {
    super(message, { ...details, code: 'FORBIDDEN', status: 403 });
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, { code: 'NOT_FOUND', status: 404 });
  }
}

export class RateLimitedError extends AppError {
  constructor(message = 'Too many requests', details: BackendErrorDetails = {}) {
    super(message, { ...details, code: 'RATE_LIMITED', status: 429 });
  }
}

export class ExternalServiceError extends AppError {
  constructor(message = 'Upstream request failed', status = 502, cause?: unknown) {
    super(message, { code: 'EXTERNAL_SERVICE_ERROR', status, cause });
  }
}

const STATUS_TO_ERROR: Record<number, (details: BackendErrorDetails) => AppError> = {
  401: (details) => new UnauthorizedError(undefined, details),
  403: (details) => new ForbiddenError(undefined, details),
  404: () => new NotFoundError(),
  422: (details) => new ValidationError(undefined, undefined, details),
  429: (details) => new RateLimitedError(undefined, details),
};

function readRetryAfter(response: Response): number | undefined {
  const seconds = Number(response.headers.get(RETRY_AFTER_HEADER));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

async function readBackendCode(response: Response): Promise<string | undefined> {
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'code' in body) {
      return typeof body.code === 'string' ? body.code : undefined;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * Converts a non-2xx backend response into a typed `AppError`.
 * Messages are generic so internal details never reach users.
 * @param response - The failed HTTP response
 */
export async function errorFromResponse(response: Response): Promise<AppError> {
  const details = {
    backendCode: await readBackendCode(response),
    retryAfterSeconds: readRetryAfter(response),
  };
  const known = STATUS_TO_ERROR[response.status];
  if (known) return known(details);
  return new ExternalServiceError(`Request failed with status ${response.status}`, response.status);
}
