'use client';

import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { SIGN_IN_PATH } from '@/constants/auth';
import { UnauthorizedError } from '@/lib/errors';
import { signOut } from '../services/auth.service';

/** Signs out, wipes every cached query so nothing of this user stays in the browser. */
export function useSignOut(): UseMutationResult<void, Error, void> {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      router.replace(SIGN_IN_PATH);
      queryClient.clear();
    },
    onError: (error) => {
      if (error instanceof UnauthorizedError) return;
      toast.error('Could not sign out. Please try again.');
    },
  });
}
