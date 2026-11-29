# Naming Convention Rules

1. Files and folders are kebab-case.
2. Components are PascalCase.
3. Hook files are `use-*.ts`. Hook functions are `useX`.
4. Use the suffixes `*.action.ts`, `*.service.ts`, `*.schema.ts` and `*.test.ts(x)`.
5. Constants are UPPER_SNAKE_CASE.
6. Types and interfaces are PascalCase with no `I`/`T` prefix.
7. Booleans start with `is`, `has`, `can` or `should`.
8. Event handlers are `handleX`. Callback props are `onX`.
9. Data functions start with `get`, `list`, `create`, `update` or `delete`.
10. Use named exports. Use default exports only where Next.js requires them (`page`, `layout`, `error`, `loading`, `not-found`, `template`, `default`).
11. URL paths are kebab-case and use plural nouns. Dynamic segments are camelCase (`[orderId]`).
12. No abbreviations except `id`, `url` and `api`.

## Examples

| Thing | ✅ Good | ❌ Bad |
|---|---|---|
| Component file | `order-table.tsx` | `OrderTable.tsx`, `orderTable.tsx` |
| Hook | `use-debounce.ts` → `useDebounce` | `debounceHook.ts` |
| Action | `create-order.action.ts` → `createOrder` | `orderActions.ts` → `doOrder` |
| Schema | `order.schema.ts` → `orderSchema` | `validation.ts` |
| Constant | `MAX_PAGE_SIZE` | `maxPageSize` |
| Type | `OrderStatus` | `IOrderStatus`, `TOrder` |
| Boolean | `isLoading`, `hasAccess` | `loading`, `access` |
| Route | `/api/v1/order-items` | `/api/getOrderItem` |

```tsx
// ❌ Bad
export default function btn({ click, disabled }: any) {
  const usr = useUser();
  return <button onClick={click} disabled={disabled}>{usr.nm}</button>;
}

// ✅ Good
type SubmitButtonProps = { isDisabled: boolean; onSubmit: () => void };

export function SubmitButton({ isDisabled, onSubmit }: SubmitButtonProps) {
  const user = useUser();
  return (
    <button onClick={onSubmit} disabled={isDisabled}>
      {user.name}
    </button>
  );
}
```

```ts
// ✅ Data functions
getOrderById(id); listOrders(filters); createOrder(input); updateOrder(id, input); deleteOrder(id);
```
