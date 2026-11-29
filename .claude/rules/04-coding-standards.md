# Coding Standards Rules

## Functions
1. One function does one thing.
2. A function has at most 30 lines.
3. A function takes at most 3 parameters. Use one object parameter for more.
4. Nesting goes at most 3 levels deep. Use early returns.
5. No boolean flag parameters.
6. Cyclomatic complexity is 10 or less.
7. Exported functions have explicit return types.

## Components
8. Logic is separated from presentation.
9. Presentational components only receive props and render.
10. Logic lives in custom hooks, services or server actions.
11. Each file exports one component.
12. A component takes at most 7 props.
13. No prop drilling beyond 2 levels.
14. No business logic and no nested ternaries inside JSX.
15. No `useEffect` for derived state.

## Files & General
16. Any file has at most 300 lines.
17. No generic `helpers.ts` / `utils.ts` / `misc.ts`. Name files by purpose.
18. No circular imports.
19. No magic numbers or strings. Use named constants.
20. No `any`. Use `unknown` and narrow it. No non-null `!`.
21. No commented-out code. Comments explain *why*, not *what*.
22. No `console.log`. Use the logger.
23. Use `const` by default. Never mutate props or state.
24. Prefer composition over inheritance.
25. No empty `catch` blocks.

## Examples

### One function, one thing
```ts
// ❌ Bad — validates, calculates, saves and emails
async function processOrder(order: Order, sendEmail: boolean) {
  if (!order.items.length) throw new Error('empty');
  let total = 0;
  for (const i of order.items) total += i.price * i.qty * 1.18;
  await db.order.create({ data: { ...order, total } });
  if (sendEmail) await mailer.send(order.email, 'Order placed');
}

// ✅ Good
const TAX_RATE = 0.18;

function calculateOrderTotal(items: OrderItem[]): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return subtotal * (1 + TAX_RATE);
}

async function placeOrder(order: Order): Promise<SavedOrder> {
  assertOrderHasItems(order);
  const total = calculateOrderTotal(order.items);
  return ordersRepository.create({ ...order, total });
}

async function notifyOrderPlaced(order: SavedOrder): Promise<void> {
  await mailer.send({ to: order.email, template: 'order-placed' });
}
```

### Max 3 params + early return
```ts
// ❌ Bad
function createUser(name: string, email: string, role: string, isActive: boolean, teamId: string) {
  if (email) {
    if (role) {
      if (isActive) { /* ... */ }
    }
  }
}

// ✅ Good
type CreateUserInput = { name: string; email: string; role: Role; teamId: string };

function createUser(input: CreateUserInput): User {
  if (!input.email) throw new ValidationError('Email is required');
  if (!input.role) throw new ValidationError('Role is required');
  return usersRepository.create(input);
}
```

### Logic separated from presentation
```tsx
// ❌ Bad — fetching, filtering and rendering in one component
'use client';
export function UserList() {
  const [users, setUsers] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  useEffect(() => {
    fetch('/api/users').then((r) => r.json()).then(setUsers);
  }, []);
  const filtered = users.filter((u) => u.name.includes(query));
  return (/* input + list markup */);
}
```

```ts
// ✅ features/users/hooks/use-user-search.ts — logic
export function useUserSearch(users: User[]) {
  const [query, setQuery] = useState('');
  const filteredUsers = useMemo(
    () => users.filter((user) => user.name.toLowerCase().includes(query.toLowerCase())),
    [users, query],
  );
  return { query, setQuery, filteredUsers };
}
```

```tsx
// ✅ features/users/components/user-list.tsx — presentation only
type UserListProps = { users: User[] };

export function UserList({ users }: UserListProps) {
  if (users.length === 0) return <EmptyState message="No users found" />;
  return (
    <ul>
      {users.map((user) => (
        <UserListItem key={user.id} user={user} />
      ))}
    </ul>
  );
}
```

```tsx
// ✅ features/users/components/user-directory.tsx — wires hook to UI
'use client';
export function UserDirectory({ users }: { users: User[] }) {
  const { query, setQuery, filteredUsers } = useUserSearch(users);
  return (
    <>
      <SearchInput value={query} onChange={setQuery} />
      <UserList users={filteredUsers} />
    </>
  );
}
```

### No derived state in useEffect
```tsx
// ❌ Bad
const [fullName, setFullName] = useState('');
useEffect(() => setFullName(`${first} ${last}`), [first, last]);

// ✅ Good
const fullName = `${first} ${last}`;
```

### No nested ternaries in JSX
```tsx
// ❌ Bad
return isLoading ? <Spinner /> : error ? <ErrorView /> : data ? <Table data={data} /> : null;

// ✅ Good
if (isLoading) return <Spinner />;
if (error) return <ErrorView />;
if (!data) return null;
return <Table data={data} />;
```

### Magic values, `any`, empty catch
```ts
// ❌ Bad
if (user.role === 'admin' && retries < 3) { /* ... */ }
function parse(data: any) { try { return JSON.parse(data); } catch {} }

// ✅ Good
const ROLE = { ADMIN: 'admin', MEMBER: 'member' } as const;
const MAX_RETRIES = 3;
if (user.role === ROLE.ADMIN && retries < MAX_RETRIES) { /* ... */ }

function parseJson(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch (error) {
    logger.warn({ error }, 'Invalid JSON payload');
    return null;
  }
}
```

## ESLint enforcement
```js
rules: {
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['warn', { max: 30, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 3],
  'max-depth': ['error', 3],
  complexity: ['error', 10],
  'no-nested-ternary': 'error',
  'no-console': ['error', { allow: ['warn', 'error'] }],
  'import/no-cycle': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/explicit-module-boundary-types': 'error',
}
```
