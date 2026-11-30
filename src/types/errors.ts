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

/** Details taken from a failed backend response. */
export type BackendErrorDetails = { backendCode?: string; retryAfterSeconds?: number };

export type AppErrorOptions = BackendErrorDetails & {
  code?: ErrorCode;
  status?: number;
  cause?: unknown;
};
