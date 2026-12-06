# diegoromanp-profile

Personal GitHub profile website built with Astro, auto-updates with GitHub statistics.

## Tech Stack
- **Languages**: TypeScript, JavaScript, Python (tests)
- **Framework**: Astro 7.3.5
- **Animation**: motion 14.0.0
- **Runtime**: Node.js >=22.12.0
- **Build**: Astro (static site generation)

## Package Manager + Commands
- **Install**: `npm ci` (CI) / `npm install`
- **Build**: `npm run build` → `astro build`
- **Test**: `npm run test` → `node --test tests/*.test.mjs && python3 -m unittest discover -s tests -v`
- **Lint/Check**: `npm run check` → `astro check && node scripts/check-profile-data.mjs && npm run readme:check`
- **Dev**: `npm run dev` → `astro dev --host 127.0.0.1`
- **Preview**: `npm run preview` → `astro preview --host 127.0.0.1`
- **Stats update**: `npm run stats:update` → `node scripts/update-github-stats.mjs`
- **README generate/check**: `npm run readme:generate` / `npm run readme:check`
- **Bundle budget**: `npm run check:budget` → `node scripts/check-bundle-budget.mjs`

## Repository Structure
- `data/` — profile.json, github-stats.json (source data)
- `docs/` — documentation
- `odd/` — Organic Driven Development task files
- `public/` — static assets
- `scripts/` — build/validation scripts (ES modules, .mjs)
- `src/` — Astro source (components/, pages/, scripts/, styles/, types.ts)
- `tests/` — JS/TS tests (.mjs, Node native test runner) + Python tests (.py, unittest)

## CI
- **Provider**: GitHub Actions (`.github/workflows/profile-pages.yml`)
- **Triggers**: push to main, schedule (weekly Mon 08:17 UTC), workflow_dispatch
- **Pipeline**: npm ci → stats:update (schedule/dispatch) → check → build → test → check:budget → deploy to GitHub Pages
- **Permissions**: contents:read, pages:write, id-token:write

## Conventions
- **Testing**: Node.js native test runner (`node --test`) for .mjs files; Python `unittest` for .py files
- **TypeScript**: strict mode via `astro/tsconfigs/strict`
- **Modules**: ES modules (.mjs extension) in scripts/ and tests/
- **Code style**: astro check for type validation; custom validation scripts for profile data and README parity