import { describe, expect, it } from 'vitest';
import { AppError, NotFoundError, errorFromResponse } from './errors';

describe('errors', () => {
  it('sets code and status on typed errors', () => {
    const error = new NotFoundError('Meme');
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ code: 'NOT_FOUND', status: 404, message: 'Meme not found' });
  });

  it('maps a 401 response to UNAUTHORIZED', () => {
    expect(errorFromResponse(new Response(null, { status: 401 })).code).toBe('UNAUTHORIZED');
  });

  it('maps an unknown failure status to EXTERNAL_SERVICE_ERROR', () => {
    const error = errorFromResponse(new Response(null, { status: 500 }));
    expect(error).toMatchObject({ code: 'EXTERNAL_SERVICE_ERROR', status: 500 });
  });
});
