# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # start dev server (http://localhost:3000)
npm run build   # production build
npm run start   # serve production build
npm run lint    # eslint (flat config, next core-web-vitals + typescript)
npx tsc --noEmit  # type check
```

No test runner is configured yet.

## Stack and setup

Next.js 16 (App Router, `src/app/`), React 19, TypeScript (strict, `@/*` → `./src/*`), Tailwind CSS v4. This is the frontend for a Meme & Game Platform; currently it is still the unmodified create-next-app starter (`page.tsx`, default metadata in `layout.tsx`).

`next.config.ts` enables non-default, cutting-edge options that affect how code must be written:

- `cacheComponents: true` and `partialPrefetching: true` — Cache Components / PPR model; dynamic data access must be handled accordingly (e.g. wrapped in `<Suspense>`, use `"use cache"` where appropriate).
- `reactCompiler: true` — React Compiler is on (via `babel-plugin-react-compiler`); avoid manual `useMemo`/`useCallback` unless needed, and keep components pure.
- `experimental.agentFeedback: true`.
- Tailwind is wired through Turbopack rules (`@tailwindcss/turbopack` loader for `*.css`) rather than PostCSS; there is no `postcss.config`. Theme tokens live in `src/app/globals.css` (`@theme inline`), with light/dark via `prefers-color-scheme`.

Because these Next/React versions are newer than most training data, consult the bundled docs in `node_modules/next/dist/docs/` (`01-app` for App Router) before relying on memory of APIs. Route props use the generated global types (e.g. `LayoutProps<"/">` in `layout.tsx`), which come from `next typegen`/`next dev` output in `.next/types`.

## Agent skills

### Issue tracker

Issues and specs are local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
