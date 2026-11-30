'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { AppError } from '@/lib/errors';
import { reportClientError } from '@/lib/report-client-error';
import { useSignIn } from '../hooks/use-sign-in';
import { getAuthErrorMessage } from '../lib/auth-error-messages';
import { signInSchema, type SignInInput } from '../schemas/sign-in.schema';

const SERVER_ERROR_STATUS = 500;

function isUnexpected(error: unknown): error is Error {
  return !(error instanceof AppError) || error.status >= SERVER_ERROR_STATUS;
}

type SignInFormState = {
  form: UseFormReturn<SignInInput>;
  onSubmit: () => Promise<void>;
  isSubmitting: boolean;
};

export function useSignInForm(): SignInFormState {
  const signIn = useSignIn();
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await signIn.mutateAsync(values);
    } catch (error) {
      if (isUnexpected(error)) reportClientError({ error });
      form.setError('root', { message: getAuthErrorMessage(error) });
    }
  });

  return { form, onSubmit, isSubmitting: signIn.isPending };
}
