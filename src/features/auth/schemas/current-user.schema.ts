import { z } from 'zod';

export const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['user', 'admin']),
  emailVerified: z.boolean(),
});

export const signInResponseSchema = z.object({ user: currentUserSchema });

export const signOutResponseSchema = z.object({ success: z.boolean() });
