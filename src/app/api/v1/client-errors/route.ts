import { NextResponse } from 'next/server';
import { z } from 'zod';
import { REQUEST_ID_HEADER } from '@/constants/api';
import { assertSameOrigin } from '@/lib/check-origin';
import { logger } from '@/lib/logger';
import { errorResponse } from '@/lib/route-response';

const MAX_TEXT_LENGTH = 2000;

const clientErrorSchema = z.object({
  message: z.string().max(MAX_TEXT_LENGTH),
  digest: z.string().max(128).optional(),
  path: z.string().max(512).optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    assertSameOrigin(request);
    const report = clientErrorSchema.parse(JSON.parse(await request.text()));
    logger.error(
      { clientError: report, requestId: request.headers.get(REQUEST_ID_HEADER) },
      'Client error reported',
    );
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error, request);
  }
}
