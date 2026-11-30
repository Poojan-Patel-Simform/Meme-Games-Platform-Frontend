'use client';

import { Button } from '@/components/ui/button';
import { useCurrentUser } from '../hooks/use-current-user';
import { useSignOut } from '../hooks/use-sign-out';

export function UserMenu() {
  const { data: user } = useCurrentUser();
  const { mutate: signOut, isPending } = useSignOut();
  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">{user.name}</span>
      <Button variant="outline" size="sm" disabled={isPending} onClick={() => signOut()}>
        Sign out
      </Button>
    </div>
  );
}
