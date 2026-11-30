'use client';

import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import { authKeys } from '../query-keys';
import type { SignInInput } from '../schemas/sign-in.schema';
import type { CurrentUser } from '../types';
import { signInWithEmail } from '../services/auth.service';

export function useSignIn(): UseMutationResult<CurrentUser, Error, SignInInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SignInInput) => signInWithEmail(input),
    onSuccess: (user) => queryClient.setQueryData(authKeys.me(), user),
  });
}
