# Git, CI/CD & Documentation Rules

## Git
1. Branch names: `feat/`, `fix/`, `chore/`, `refactor/`, `docs/`, `test/` + kebab-case description.
2. Commits follow Conventional Commits: `type(scope): subject`.
3. Each PR does one thing and changes ~400 lines at most.
4. Every PR uses the PR template and needs at least 1 approval.
5. No direct pushes to `main`. Merge only when CI is green.
6. Rebase or squash before merge. Keep history linear.

## CI/CD
7. CI runs, in order: install → typecheck → lint → test → build → e2e.
8. Every PR gets a preview deployment.
9. Run DB migrations before deploying the new app version.
10. Self-hosted deploys use `output: 'standalone'` with a multi-stage Docker build.
11. Every deployment has a rollback plan.
12. Secrets live in the CI/CD secret store, never in workflow files.

## Documentation
13. The README covers: setup, scripts, env variables, architecture overview.
14. Record major technical decisions as ADRs in `docs/adr/NNNN-title.md`.
15. The project has a `CLAUDE.md` pointing to these rules.
16. Exported utilities and services have JSDoc.

## Examples

### Branches & commits
```
✅ feat/order-export        ✅ fix/login-redirect-loop
❌ new-stuff                ❌ poojan-branch

✅ feat(orders): add CSV export
✅ fix(auth): prevent redirect loop on expired session
✅ refactor(users): extract user search hook
❌ fixed stuff
❌ WIP
```

### PR template
```md
<!-- .github/pull_request_template.md -->
## What
## Why
## How to test
## Screenshots (UI changes)
## Checklist
- [ ] Follows folder structure & naming rules
- [ ] Inputs validated, auth checked server-side
- [ ] Loading / empty / error states handled
- [ ] Tests added or updated
- [ ] No secrets or console.log
```

### GitHub Actions
```yaml
# .github/workflows/ci.yml
name: CI
on: [pull_request]
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test -- --coverage
      - run: pnpm build
      - run: pnpm exec playwright install --with-deps && pnpm e2e
```

### Dockerfile (standalone)
```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN corepack enable && pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 3000
CMD ["node", "server.js"]
```

### JSDoc
```ts
/**
 * Calculates the order total including tax.
 * @param items - Line items in the order
 * @returns Total amount in minor units (cents)
 */
export function calculateOrderTotal(items: OrderItem[]): number { /* ... */ }
```
