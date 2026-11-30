import { apiClient } from '@/lib/api-client';
import { UnauthorizedError } from '@/lib/errors';
import {
  currentUserSchema,
  signInResponseSchema,
  signOutResponseSchema,
} from '../schemas/current-user.schema';
import type { SignInInput } from '../schemas/sign-in.schema';
import type { CurrentUser } from '../types';

/**
 * Reads who is signed in.
 * @returns The current user, or `null` when there is no session (a `401` is not an error here)
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    return await apiClient.get('/me', { schema: currentUserSchema });
  } catch (error) {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }
}

/**
 * Signs in with email and password. The backend sets the session cookie.
 * @param input - Credentials and the remember-me choice
 */
export async function signInWithEmail(input: SignInInput): Promise<CurrentUser> {
  const response = await apiClient.post('/api/auth/sign-in/email', {
    body: input,
    schema: signInResponseSchema,
  });
  return response.user;
}

/** Ends the current session on the backend. */
export async function signOut(): Promise<void> {
  await apiClient.post('/api/auth/sign-out', { body: {}, schema: signOutResponseSchema });
}
