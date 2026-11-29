# Project Setup & Tooling Rules

1. Use the App Router only. Never create a `pages/` directory.
2. TypeScript `strict: true` and `noUncheckedIndexedAccess: true` are mandatory.
3. Use pnpm only. Pin Node in `.nvmrc` and `package.json#engines`.
4. Use the `@/*` path alias. Never use `../../` imports that cross folders.
5. Lint errors and type errors fail the build.
6. Commit `.env.example`. Never commit `.env`, `.env.local` or `.env.*.local`.
7. Husky + lint-staged run lint and typecheck on staged files before every commit.

## Examples

```jsonc
// ✅ tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

```json
// ✅ package.json
{
  "packageManager": "pnpm@9.12.0",
  "engines": { "node": ">=20.11" },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run",
    "e2e": "playwright test"
  },
  "lint-staged": { "*.{ts,tsx}": ["eslint --fix", "prettier --write"] }
}
```

```ts
// ❌ Bad
import { Button } from '../../../components/ui/button';
// ✅ Good
import { Button } from '@/components/ui/button';
```
