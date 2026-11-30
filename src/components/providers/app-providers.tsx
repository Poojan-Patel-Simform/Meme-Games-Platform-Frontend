import type { ReactNode } from 'react';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from '@/components/ui/sonner';
import { QueryProvider } from '@/components/providers/query-provider';
import { WebVitals } from '@/components/providers/web-vitals';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <NuqsAdapter>
      <QueryProvider>
        {children}
        <Toaster />
        <WebVitals />
      </QueryProvider>
    </NuqsAdapter>
  );
}
