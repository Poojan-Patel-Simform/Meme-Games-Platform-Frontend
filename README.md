# Meme & Game Platform — Frontend

Next.js 16 (App Router) frontend for the Meme & Game Platform. All data comes from a separate backend API.

## Setup

```bash
nvm use                      # Node 22 (.nvmrc)
npm ci
cp .env.example .env.local   # then edit values
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                  | What it does                          |
| ----------------------- | ------------------------------------- |
| `npm run dev`           | Dev server                            |
| `npm run build`         | Production build                      |
| `npm run typecheck`     | `tsc --noEmit`                        |
| `npm run lint`          | ESLint                                |
| `npm run format`        | Prettier (write)                      |
| `npm test`              | Vitest unit/component tests           |
| `npm run test:coverage` | Vitest with 80% coverage thresholds   |
| `npm run e2e`           | Playwright (`npx playwright install`) |
| `npm run analyze`       | Build with bundle analyzer            |

Git hooks (Husky) run lint-staged + typecheck on commit, commitlint on the message, and tests on push.

## Environment variables

| Variable              | Scope  | Required | Purpose                                                  |
| --------------------- | ------ | -------- | -------------------------------------------------------- |
| `API_BASE_URL`        | server | yes      | Backend URL that `/api/backend/*` is rewritten to        |
| `NEXT_PUBLIC_APP_URL` | public | yes      | This app's origin (CSRF origin check)                    |
| `LOG_LEVEL`           | server | no       | `debug` / `info` / `warn` / `error`                      |
| `APP_VERSION`         | server | no       | Reported by `/api/v1/health` (defaults to Vercel commit) |

Validation lives in `src/lib/env.ts`; the build fails if a required value is missing.

## Architecture

- Browser → TanStack Query hook → `*.service.ts` → `src/lib/api-client.ts` → `/api/backend/*` → backend (rewrite in `next.config.ts`). Auth is the backend's `httpOnly` cookie. See [ADR-0002](docs/adr/0002-client-side-fetching-behind-same-origin-proxy.md).
- Feature code in `src/features/<feature>`; shared UI in `src/components` (`ui` = shadcn/ui); routing only in `src/app`.
- Static security headers and CSP in `next.config.ts` ([ADR-0001](docs/adr/0001-static-csp-over-nonce.md)); request ID set in `src/proxy.ts`.
- App endpoints: `GET /api/v1/health`, `POST /api/v1/vitals`, `POST /api/v1/client-errors`.
- Conventions are documented in `.claude/rules/` and enforced by `eslint.config.mjs`.

## Deployment

Vercel Git integration: every PR gets a preview, `main` deploys to production. Roll back with Vercel Instant Rollback.
