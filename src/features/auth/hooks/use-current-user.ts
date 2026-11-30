'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { authKeys } from '../query-keys';
import { getCurrentUser } from '../services/auth.service';

import type { CurrentUser } from '../types';

const CURRENT_USER_STALE_TIME_MS = 60_000;

/** The single source of identity and role. `data` is `null` when signed out. */
export function useCurrentUser(): UseQueryResult<CurrentUser | null> {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: getCurrentUser,
    staleTime: CURRENT_USER_STALE_TIME_MS,
    refetchOnWindowFocus: true,
    retry: false,
  });
}
