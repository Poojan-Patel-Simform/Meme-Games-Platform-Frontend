import type { ReactNode } from 'react';
import { AuthGate, UserMenu } from '@/features/auth';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <header className="flex items-center justify-between border-b px-6 py-3">
        <span className="font-semibold">Meme &amp; Game Platform</span>
        <UserMenu />
      </header>
      {children}
    </AuthGate>
  );
}
