import { AppError } from '@/lib/errors';

const GENERIC_MESSAGE = 'Something went wrong. Please try again.';
const FALLBACK_WAIT_MESSAGE = 'Too many attempts. Please wait a moment and try again.';

/** Backend error code → what the user reads. Raw backend text is never shown. */
const MESSAGES_BY_BACKEND_CODE: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Wrong email or password.',
  EMAIL_NOT_VERIFIED: 'Please verify your email before signing in.',
  BANNED_USER: 'Your account has been blocked.',
};

function rateLimitedMessage(seconds: number | undefined): string {
  if (!seconds) return FALLBACK_WAIT_MESSAGE;
  const unit = seconds === 1 ? 'second' : 'seconds';
  return `Too many attempts. Try again in ${seconds} ${unit}.`;
}

/**
 * Turns any failure into copy that is safe to show on an auth screen.
 * @param error - The thrown value
 */
export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof AppError)) return GENERIC_MESSAGE;
  if (error.code === 'RATE_LIMITED') return rateLimitedMessage(error.retryAfterSeconds);
  const known = error.backendCode ? MESSAGES_BY_BACKEND_CODE[error.backendCode] : undefined;
  return known ?? GENERIC_MESSAGE;
}
