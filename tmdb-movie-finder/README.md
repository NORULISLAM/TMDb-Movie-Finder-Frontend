# TMDb Movie Finder — README

> Next.js (App Router) + TypeScript + Tailwind + Playwright + Vitest
> Search movies, view details, and favorite/unfavorite. API calls proxy TMDb to keep the key server-side. Dark mode supported.

---

## Screenshots

![alt text]({5F358C94-B3C5-4217-85D3-DD5A4DDB9BEE}.png)

![alt text]({480D30F8-ED6D-4813-B0D2-6C9446ADC3DE}.png)

![alt text]({93A036F7-C44A-4FE5-B86D-D18F1F0133E6}.png)

## 1) Overview

This app implements the coding test requirements:

- Search films
- See movie details
- Favorite / unfavorite
- See favorite list
- Smooth UI polish & clear naming

Spec source (summary): search via TMDb, details endpoint, local favorites, focus on UX/naming; deliver via private repo.

**Data flow**: UI → `lib/tmdb.ts` → `/api/tmdb/*` route handlers → TMDb → UI; favorites saved via a small library.

---

## 2) Tech Stack

- **Framework**: Next.js (App Router), React 19
- **Lang/Types**: TypeScript
- **UI**: Tailwind
- **State**: lightweight hook for favorites
- **Tests**: Vitest (+ RTL) for units, Playwright for E2E
- **CI**: GitHub Actions (install → lint/typecheck/dead-code → unit+coverage → e2e → build)
- **Deploy**: Vercel (Preview on PR, Production on `main`)
  Scripts and versions are defined in `package.json`.

---

## 3) Repository Structure

```
app/                # routes (App Router) + API route handlers
components/         # UI components (incl. primitives in components/ui/*)
hooks/              # useFavorites, etc.
lib/                # TMDb client, schemas, helpers (pure & testable)
public/             # static assets
tests/              # unit + e2e
.github/workflows/  # CI (quality + deploy)
```

Architecture and dark-mode notes.

---

## 4) Quick Start (Local)

> **Prereqs**: Node 22+, PNPM or NPM, TMDb API key.

1. git clone <YOUR_REPO_URL>
   cd .\tmdb-movie-finder\

Copy-Item .env.example .env.local

# set:

# TMDB_API_KEY=xxxxx

# TMDB_BASE_URL=https://api.themoviedb.org/3

2. **Install & run**

   ```bash
   pnpm i
   pnpm dev   # http://localhost:3000
   ```

3. **Unit tests**

   ```bash
   pnpm test
   pnpm test:coverage
   ```

4. **E2E tests (Playwright)**

   ```bash
   pnpm test:e2e        # headless (CI-like)
   pnpm test:e2e:ui     # with Playwright UI
   pnpm test:e2e:headed # visible browser
   ```

Commands are defined in package.json.

---

## 5) Docker (Optional)

A `Dockerfile` and `docker-compose.yml` are provided. Typical flow:

```bash
# build + run
docker compose up --build
# ensure TMDB_API_KEY (and TMDB_BASE_URL) are passed via env
```

Reference run instructions and env expectation.

---

## 6) Environment Variables

| Name            | Where                             | Purpose                        |
| --------------- | --------------------------------- | ------------------------------ |
| `TMDB_API_KEY`  | `.env.local` / CI Secret / Vercel | Server-side calls to TMDb      |
| `TMDB_BASE_URL` | optional (default used)           | `https://api.themoviedb.org/3` |

Set for both **Preview** and **Production** on Vercel.

---

## 7) NPM / PNPM Scripts (Most Used)

| Script            | What it does                               |
| ----------------- | ------------------------------------------ |
| `dev`             | Next dev server                            |
| `build`           | Next build                                 |
| `start`           | Next start (production)                    |
| `typecheck`       | `tsc --noEmit`                             |
| `lint`            | ESLint                                     |
| `format`          | Prettier                                   |
| `deadcode`        | knip strict + ts-prune                     |
| `check:quality`   | typecheck + lint + deadcode                |
| `test`            | Vitest (unit)                              |
| `test:coverage`   | Vitest with coverage                       |
| `test:e2e`        | Playwright headless                        |
| `test:e2e:ui`     | Playwright with UI                         |
| `test:e2e:headed` | Playwright headed                          |
| `test:ci`         | quality gate → coverage → E2E (used in CI) |

All scripts and versions as declared.

---

## 8) CI / CD (GitHub Actions + Vercel)

**Workflow** (on PRs & `main`):

- `quality`: checkout → Node 22 + pnpm cache → install → `test:ci` → `build`
- `deploy` (main only): Vercel link/pull → deploy to production

**GitHub Secrets (required):**

- `TMDB_API_KEY`
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

**Vercel Project Env (Preview & Prod):**

- `TMDB_API_KEY`
- `TMDB_BASE_URL=https://api.themoviedb.org/3`

These steps ensure PRs have previews and CI blocks regressions.

**Reviewer happy-path** (recommended):

```bash
git checkout -b feat/ci-e2e-vercel
# add/change files, commit
git push -u origin feat/ci-e2e-vercel
# open PR -> checks + preview link auto
```

Context & rationale for CI/E2E/Vercel preview.

---

## 9) Testing Strategy

- **Units (Vitest + RTL)**: helpers in `lib/` are pure; hooks isolated for easy mocking.
- **E2E (Playwright)**: exercises search → detail → favorite → persistence; artifacts (trace/screenshot) uploaded on failure.
- **Quality gate**: typecheck + lint + dead-code before tests in CI.

Plan emphasizes deterministic tests (e.g., `data-testid="fav-toggle"`) and a11y-friendly markup (`aria-pressed`).

---

## 10) UX, A11y, and Perf

- Subtle motion on cards
- Skeleton loaders for grid & details
- Keyboard & screen reader support: labelled inputs, focus rings, `aria-pressed` on favorite
- Mobile-first responsive grid (2 → 6 columns)
- `next/image` lazy loading; future: windowing for large result sets

These points mirror the UI polish plan.

---

## 11) AI-Driven Development (per assignment v0.1.0)

**Approach**
Pseudo-code → AI scaffold → human refactor (architecture, naming, a11y) → tests → polish. Prompts are kept near modules (as code comments / commit messages). Effects are isolated; pure logic lives in `lib/` for easy testing.

**Representative prompts (to reproduce work):**

- “Scan for a11y issues and propose minimal Tailwind fixes; keep semantics and add focus rings where needed.”
- “Suggest 3 tasteful micro-interactions for MovieCard; implement with the least re-renders.”
- “Generate more Vitest cases for FavoritesStore (duplicate add, corrupted JSON, SSR).”
- “Review naming and file structure for clarity; list files to split if >150 lines.”
- “Create a short PERF note for large lists (windowing strategy without adding deps).”

**Work log**
Use many small commits with explicit scope tags (e.g., `feat(api):`, `test(hook):`, `web:`).

---

## 12) Assumptions & Trade-offs

- Public movie data; favorites scoped per user (demo uses client persistence).
- API proxy keeps TMDb key server-side (production); for the test, simplicity is prioritized.
- Minimal caching acceptable; future: windowing/pagination for large lists.

Captured across README/notes for reviewer transparency.

---

## 13) How to Extend (Next Steps)

- Persist favorites server-side (auth + DB) for multi-device sync
- Add rate-limiting & retries on TMDb proxy
- Introduce list virtualization when results > 200
- Expand tests: error paths, offline mode, image fallbacks

Planning notes emphasize minimal, focused changes first.

---

## 14) Troubleshooting

- **Playwright timeouts**: ensure the details page contains a visible `<h1>` movie title; wait for `data-testid="fav-toggle"` before asserting.
- **Install issues**: ensure Node 22; pin/align tooling if a package causes lockfile friction.
- **Secrets missing in CI**: set GitHub Action secrets and Vercel env; never commit keys.

---

## 15) Reviewer Checklist (Quick)

- [ ] **README** clear with setup, CI, prompts, trade-offs
- [ ] **Unit & E2E** green locally and in CI
- [ ] **Vercel Preview** link on PR; no secrets in repo
- [ ] **A11y & UX**: focus rings, semantics, skeletons, motion subtlety

---

## 16) Appendix — Coding Test Source

Original problem statement & delivery expectations (summary above).

---

### One-page “How to Use the App”

1. Open `/` → search any movie.
2. Click a card → details page with the poster, overview, and a big **Favorite** button (toggle).
3. Go to **Favorites** page to see saved movies; click through to details.
4. Keyboard: `Enter` to submit search; Tab highlights focus states. (A11y)

---

### AI Assistants — Copy-Paste Prompts (Cursor/Copilot/Gemini)

- “Refactor `MovieCard` for a11y: keyboard focus, alt text, `aria-pressed`, responsive grid; keep Tailwind minimal.”
- “Create `/api/tmdb/search` route handler with zod validation; return a slim Movie schema and proper 200/400.”
- “Write Vitest for favorites: add/remove/toggle; handle duplicate add & corrupted JSON; SSR guard.”
- “Propose 3 micro-interactions (hover/tap); implement with minimal re-renders.”
- “Scan repo for dead code (knip/ts-prune) and suggest safe deletions; keep the diff small.”

---

## For easy use refarance env:

```
TMDB_API_KEY=44f11d4cb371453b1916e6651d2fdb44

TMDB_BASE_URL=https://api.themoviedb.org/3


NEXT_PUBLIC_SITE_URL=http://localhost:3000

PORT=3000
```

**License**: (private).
