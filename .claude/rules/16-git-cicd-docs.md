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
9. No migrations here. Deploy only changes compatible with the currently deployed backend.
10. The app deploys to Vercel (Git integration). No Docker. Set `API_BASE_URL` and `NEXT_PUBLIC_APP_URL` per environment in Vercel.
11. Rollback plan: instantly promote the previous deployment in Vercel (Instant Rollback). Backend-compatible changes only.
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
CI lives in `.github/workflows/ci.yml` and runs: `npm ci` → `typecheck` → `lint` → `format:check` → `test:coverage` → `build` → `e2e`, plus a separate `npm audit` job. Dependabot (`.github/dependabot.yml`) opens weekly update PRs.

### JSDoc
```ts
/**
 * Calculates the order total including tax.
 * @param items - Line items in the order
 * @returns Total amount in minor units (cents)
 */
export function calculateOrderTotal(items: OrderItem[]): number { /* ... */ }
```
