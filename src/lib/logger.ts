import 'server-only';
import pino from 'pino';
import { env } from '@/lib/env';

/** Structured server logger. Always log objects with context, never concatenated strings. */
export const logger = pino({
  level: env.LOG_LEVEL ?? (env.NODE_ENV === 'production' ? 'info' : 'debug'),
  redact: ['password', 'token', 'authorization', '*.password', '*.token', 'req.headers.cookie'],
  base: { service: 'web', version: env.APP_VERSION },
});
