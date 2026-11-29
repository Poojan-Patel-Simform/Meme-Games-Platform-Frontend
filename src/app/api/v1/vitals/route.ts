import { NextResponse } from 'next/server';
import { z } from 'zod';
import { REQUEST_ID_HEADER } from '@/constants/api';
import { assertSameOrigin } from '@/lib/check-origin';
import { logger } from '@/lib/logger';
import { errorResponse } from '@/lib/route-response';

const vitalSchema = z.object({
  name: z.string().max(32),
  value: z.number(),
  rating: z.string().max(32).optional(),
  id: z.string().max(64),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    assertSameOrigin(request);
    const metric = vitalSchema.parse(JSON.parse(await request.text()));
    logger.info({ metric, requestId: request.headers.get(REQUEST_ID_HEADER) }, 'Web vital');
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error, request);
  }
}
