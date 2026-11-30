'use client';

import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NEXT_PARAM } from '@/constants/auth';
import { SignInForm } from '../components/sign-in-form';
import { useRedirectSignedIn } from '../hooks/use-redirect-signed-in';

export function SignInScreen() {
  useRedirectSignedIn(useSearchParams().get(NEXT_PARAM));
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>Sign in</h1>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SignInForm />
        </CardContent>
      </Card>
    </main>
  );
}
