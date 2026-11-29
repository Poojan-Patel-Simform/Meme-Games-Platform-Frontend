import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { REQUEST_ID_HEADER } from '@/constants/api';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';

/**
 * Converts any thrown value into a JSON error response that carries the request ID.
 * Unexpected errors are logged and replaced with a generic message.
 */
export function errorResponse(error: unknown, request: Request): NextResponse {
  const requestId = request.headers.get(REQUEST_ID_HEADER) ?? undefined;
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, requestId } },
      { status: error.status },
    );
  }
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Invalid request body.', requestId } },
      { status: 400 },
    );
  }
  logger.error({ error, requestId }, 'Unexpected route handler error');
  return NextResponse.json(
    { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.', requestId } },
    { status: 500 },
  );
}
