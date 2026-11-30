import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

export function GET(): NextResponse {
  return NextResponse.json({
    status: 'ok',
    version: env.APP_VERSION,
    timestamp: new Date().toISOString(),
  });
}
