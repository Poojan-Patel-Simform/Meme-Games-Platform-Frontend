# Project Setup & Tooling Rules

1. Use the App Router only. Never create a `pages/` directory.
2. TypeScript `strict: true` and `noUncheckedIndexedAccess: true` are mandatory.
3. Use npm only (commit `package-lock.json`, install with `npm ci` in CI). Pin Node in `.nvmrc` and `package.json#engines`.
4. Use the `@/*` path alias. Never use `../../` imports that cross folders.
5. Lint errors and type errors fail the build.
6. Commit `.env.example`. Never commit `.env`, `.env.local` or `.env.*.local`.
7. Husky hooks: `pre-commit` runs lint-staged (eslint + prettier on staged files) then `npm run typecheck`; `commit-msg` runs commitlint (Conventional Commits); `pre-push` runs `npm test`.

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
  "packageManager": "npm@11.11.0",
  "engines": { "node": ">=22.12 <23", "npm": ">=10" },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "e2e": "playwright test"
  },
  "lint-staged": { "*.{ts,tsx,mjs}": ["eslint --fix --max-warnings=0", "prettier --write"] }
}
```

```ts
// ❌ Bad
import { Button } from '../../../components/ui/button';
// ✅ Good
import { Button } from '@/components/ui/button';
```
