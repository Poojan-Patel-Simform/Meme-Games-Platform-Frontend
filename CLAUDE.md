# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev            # dev server (http://localhost:3000)
npm run build          # production build
npm run typecheck      # tsc --noEmit
npm run lint           # eslint (zero warnings allowed in lint-staged)
npm run format         # prettier --write .
npm test               # vitest (unit/component, MSW for HTTP)
npm run test:coverage  # vitest with 80% thresholds
npm run e2e            # playwright (tests/e2e)
```

Use npm only. Node is pinned to 22 in `.nvmrc`. Copy `.env.example` to `.env.local` before running; the build fails on missing env.

Git hooks (Husky): `pre-commit` = lint-staged + typecheck, `commit-msg` = commitlint (Conventional Commits), `pre-push` = tests.

## Stack and setup

Next.js 16 (App Router, `src/app/`), React 19, TypeScript (strict + `noUncheckedIndexedAccess`, `@/*` → `./src/*`), Tailwind CSS v4, shadcn/ui (`src/components/ui`, neutral base, light/dark via `prefers-color-scheme`), TanStack Query, Zod, pino. Deployed on Vercel.

Architecture in one paragraph: the browser calls the backend only through TanStack Query hooks → `*.service.ts` → `src/lib/api-client.ts` → same-origin `/api/backend/*`, rewritten in `next.config.ts` to `API_BASE_URL`. Auth is the backend's `httpOnly` cookie. No Server Actions, no database, no Sentry. See `docs/adr/`. The rules in `.claude/rules/` are the source of truth for conventions and match the ESLint config.

`next.config.ts` enables non-default options that affect how code must be written:

- `cacheComponents: true` and `partialPrefetching: true` — Cache Components / PPR. Keep pages prerenderable; this is why the CSP is static (ADR-0001).
- `reactCompiler: true` — avoid manual `useMemo`/`useCallback` unless needed, and keep components pure.
- Tailwind is wired through Turbopack rules (`@tailwindcss/turbopack`); there is no `postcss.config`. Theme tokens live in `src/app/globals.css`.
- The edge hook is `src/proxy.ts` (Next 16 renamed `middleware`).

Next/React versions are newer than most training data; consult `node_modules/next/dist/docs/` (`01-app`) before relying on memory of APIs.

## Agent skills

### Issue tracker

Issues and specs are local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
