export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'EXTERNAL_SERVICE_ERROR'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

type AppErrorOptions = { code?: ErrorCode; status?: number; cause?: unknown };

/** Base class for every error the app raises on purpose. */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly status: number;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = new.target.name;
    this.code = options.code ?? 'INTERNAL_ERROR';
    this.status = options.status ?? 500;
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Invalid input',
    public readonly fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message, { code: 'VALIDATION_ERROR', status: 422 });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Please sign in') {
    super(message, { code: 'UNAUTHORIZED', status: 401 });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have access') {
    super(message, { code: 'FORBIDDEN', status: 403 });
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, { code: 'NOT_FOUND', status: 404 });
  }
}

export class ExternalServiceError extends AppError {
  constructor(message = 'Upstream request failed', status = 502, cause?: unknown) {
    super(message, { code: 'EXTERNAL_SERVICE_ERROR', status, cause });
  }
}

const STATUS_TO_ERROR: Record<number, () => AppError> = {
  401: () => new UnauthorizedError(),
  403: () => new ForbiddenError(),
  404: () => new NotFoundError(),
};

/**
 * Converts a non-2xx backend response into a typed `AppError`.
 * Messages are generic so internal details never reach users.
 * @param response - The failed HTTP response
 */
export function errorFromResponse(response: Response): AppError {
  const known = STATUS_TO_ERROR[response.status];
  if (known) return known();
  return new ExternalServiceError(`Request failed with status ${response.status}`, response.status);
}
