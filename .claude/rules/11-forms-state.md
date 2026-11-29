---
paths:
  - "src/**/*.tsx"
  - "src/**/hooks/**"
  - "src/**/*.schema.ts"
  - "src/**/*.action.ts"
---

# Forms & State Management Rules

## Forms
1. Client and server use the same Zod schema (`*.schema.ts`).
2. Use React Hook Form + `zodResolver` on the client.
3. Always validate again on the server inside the action.
4. Show server field errors on the matching field.
5. Disable the submit button and show progress while pending.
6. Link every error to its input with `aria-invalid` and `aria-describedby`.
7. Form logic lives in a hook (`use-*-form.ts`). The form component only renders.

## State
8. Choose state in this order: server state → URL state → local state → context → global store.
9. Filters, search, tabs and pagination live in the URL (`searchParams` / `nuqs`).
10. Use a global store (Zustand) only for true app-wide client state (cart, UI prefs).
11. Never copy server data into a global store.
12. Context holds rarely changing values only (theme, locale, current user).

## Examples

### Shared schema
```ts
// src/features/auth/schemas/register.schema.ts
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
});
export type RegisterInput = z.infer<typeof registerSchema>;
```

### Server action re-validates
```ts
// src/features/auth/actions/register.action.ts
'use server';
export async function register(input: RegisterInput): Promise<ActionResult<{ userId: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return fail('VALIDATION_ERROR', 'Invalid input', parsed.error.flatten().fieldErrors);
  try {
    const user = await usersService.register(parsed.data);
    return ok({ userId: user.id });
  } catch (error) {
    return toActionError(error);
  }
}
```

### Logic in a hook
```ts
// src/features/auth/hooks/use-register-form.ts
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';

export function useRegisterForm() {
  const router = useRouter();
  const form = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', password: '' } });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await register(values);
    if (result.success) return router.push('/dashboard');
    applyServerErrors(form, result.error.fieldErrors);
    form.setError('root', { message: result.error.message });
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
```

### Presentational form
```tsx
// src/features/auth/components/register-form.tsx
'use client';
export function RegisterForm() {
  const { form, onSubmit, isSubmitting } = useRegisterForm();
  const { register, formState: { errors } } = form;

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormField label="Name" id="name" error={errors.name?.message} {...register('name')} />
      <FormField label="Email" id="email" type="email" error={errors.email?.message} {...register('email')} />
      <FormField label="Password" id="password" type="password" error={errors.password?.message} {...register('password')} />
      {errors.root && <p role="alert">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create account'}</Button>
    </form>
  );
}
```

### Accessible field
```tsx
export function FormField({ label, id, error, ...inputProps }: FormFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...inputProps} />
      {error && <p id={errorId} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
```

### URL state for filters
```tsx
// ❌ Bad — filters lost on refresh, not shareable
const [status, setStatus] = useState('all');

// ✅ Good
'use client';
import { useQueryState, parseAsInteger } from 'nuqs';

export function useOrderFilters() {
  const [status, setStatus] = useQueryState('status', { defaultValue: 'all', shallow: false });
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({ shallow: false }));
  return { status, setStatus, page, setPage };
}
```

### Global store only for client state
```ts
// ❌ Bad — duplicating server data
const useStore = create(() => ({ orders: [] as Order[] }));

// ✅ Good — real client-only state
type CartState = { items: CartItem[]; addItem: (item: CartItem) => void; clear: () => void };
export const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  clear: () => set({ items: [] }),
}));
```
