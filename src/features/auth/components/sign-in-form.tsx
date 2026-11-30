'use client';

import { Button } from '@/components/ui/button';
import { CheckboxField } from '@/components/shared/checkbox-field';
import { FormError } from '@/components/shared/form-error';
import { FormField } from '@/components/shared/form-field';
import { useSignInForm } from '../hooks/use-sign-in-form';

export function SignInForm() {
  const { form, onSubmit, isSubmitting } = useSignInForm();
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <CheckboxField label="Remember me" {...register('rememberMe')} />
      <FormError message={errors.root?.message} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
