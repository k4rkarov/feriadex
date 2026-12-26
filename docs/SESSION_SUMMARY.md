# SESSION_SUMMARY

> Append-only log, newest first. One block per working session: what changed,
> what was decided, what's next.

---

## Session 20 — 2026-07-10 — Deploy + SEO + mobile polish
**Done**
- **Deployed** to GitHub Pages (project page `k4rkarov.github.io/feriadex`):
  `.github/workflows/deploy.yml` (build → Pages), `basePath`/`assetPrefix` from
  `NEXT_PUBLIC_BASE_PATH`, `lib/asset.ts` prefixing CSS/img/metadata paths.
- **SEO**: OpenGraph + Twitter meta, `metadataBase`, keywords, favicon/apple
  icon (icon.png), `app/robots.ts` + `app/sitemap.ts` (`lib/site.ts`).
- **Branding**: logo in header, favicon; decorative animated background
  (palms/sun/moon/clouds) — later kept, wallpaper removed.
- **Mobile**: viewport meta, overflow guard, stacking/centering ≤640px,
  one-line weekday buttons, iOS date-input overflow fix, InfoTip + calendar
  balloons clamped within viewport, per-holiday clickable day names.
- Footer credit "@k4rkarov". Docs synced (Epic R/I/D done).

**Next:** share via URL (E4), period-overlap handling (G-A3), CI/eslint.

---

## Session 19 — 2026-07-09 — UI iteration → v1 done (committed)
**Focus:** many rounds of UX feedback turning the shell into a finished v1.

**Highlights**
- **Regime:** replaced CLT/PJ dropdown with a **"Regime CLT" slider toggle**
  (on = law rules; off = free mode). PJ has no real vacation rules — free mode.
- **Free split builder:** stepper for block count + one field per block + live
  total + "Equilibrar" (replaced the raw comma text input).
- **CLT split:** rule-driven — all valid partitions (one ≥14, others ≥5) ranked
  by best rest, top-6 + "ver todas" (`SchemeTabs`), inline beside "Dividir em".
- **Result:** period tabs → best-window-per-month sub-tabs grouped by year
  (side by side) → colored calendar; `Dias extras` (red) + `Máx. possível`
  (green) badges; two-color numbers (férias azul / extra vermelho).
- **Holiday counter:** 4th category **Facultativos** (Carnaval seg/ter, Quarta
  de Cinzas, Corpus Christi) with descriptions; per-day checkboxes + "Todos".
- **Data fixes:** national count deduped to the real 12-month window (was 28 →
  13); estadual recomputed from a curated rule table (RJ/PE now show); curated
  municipal: Recife São João, Rio São Sebastião, SP Aniversário.
- **Fixes:** numeric inputs use text state (can be emptied); `periodOptions`
  loop bug (PJ maxPeriods huge → Firefox freeze) capped; hydration warning
  suppressed on `<html>`; searchable accent-insensitive `SearchSelect`; theme
  `color-scheme` for native controls; SVG icons (no emoji) for law/theme.

**State:** 60 tests green; `next build` clean. Committed as **"v1 done"**.

---

## Session 18 — 2026-07-09 — State holidays computed (drop the open dataset for estadual)
**Focus:** RJ/PE (and others) showed no state holiday because the the open dataset
estadual dataset stopped at 2026 and their dates fell outside the window.

**Done**
- Replaced the estadual dataset with a **computed rule table**
  (`src/br/estadual.ts`) from the owner-provided official state-holiday list:
  fixed dates + PE's "first Sunday of March" rule. Valid for **any year**.
- Deleted `src/data/estadual.json` + `scripts/import-estadual.ts`; the open dataset no
  longer used for estadual (still used for municipal — owner's list had none).
  Updated `DATA_LICENSE.md`. G-H5 resolved.
- Verified: RJ São Jorge 2027-04-23, PE Data Magna 2027-03-07 now appear in a
  12-month window; ES/MT/PR correctly empty. 60 tests green; web build clean.

---

## Session 17 — 2026-07-09 — Post-test fixes (counts, counter, split UX)
**Focus:** 5 fixes from the user's second test.

1. National count was 28 → fixed: removed Quarta-feira de Cinzas (half-day, not
   a full holiday), and `loadHolidays` now filters to the actual `[from,to]`
   window (no per-calendar-year double-count). A 12-month window = **13**
   (10 official + Carnaval seg/ter + Corpus). Verified.
2. Holiday counter is now **clickable** — each level (Nac/Est/Mun) expands its
   dated holiday list (`holidayLists` deduped by precedence).
3. Deleted the deadline hint sentence.
4. Brought the split control back as a **"Dividir em" dropdown** (was tabs).
5. Renamed to **"Dias disponíveis"** + **"Dividir em"** (max 3 for CLT); abono
   is now implicit; the **"monte o seu" custom input shows only for PJ**.

**New core:** `partitionsInto` + `bestSplit(cal, total, periods, …, constraints)`
— enumerate valid partitions into N periods, pick the most rest. Tested.

**Verified:** 59 tests green; web typecheck + `next build` clean.

---

## Session 16 — 2026-07-09 — Redesign R3/R4/R5: full UI overhaul
**Focus:** the redesign UI, in the agreed order.

**R3 (chrome):** theme toggle (system default, persisted, no-FOUC script);
wider layout + 17px base font; `Header` with title + info button ⚖️ (tooltip =
CLT summary, opens the law in a new tab); `Footer` (privacy link + copyright);
`/politica-privacidade` stub page.

**R4 (form):** city dropdown filtered by state (lazy `brCities`); live
`HolidayCounter` (Nac/Est/Mun via `countHolidays`, dedup); removed the
include-optional toggle (always on) and the "Dias de férias" field; entitlement
(default 30) is the only days field; `model.loadHolidays` merges the 3 levels
(municipal lazy).

**R5 (calendar):** `SplitEditor` reworked to preset **tabs** + custom inputs
with **auto re-calc** (no button); `CalendarView` month-grid colors each block
via `describeWindow` (azul = férias, roxo = extra, vermelho = extra-feriado)
with legend + Início/Retorno/Extras/Total; removed the top-5 list.

**Verified:** `next build` clean (First Load JS ~103 KB — per-UF data
code-split/lazy); web typecheck clean; 54 package tests green.

**Epic R complete.** Remaining is polish (R6: shadcn, share via URL) + deploy
(Epic I) + monetization (Epic J).

---

## Session 15 — 2026-07-09 — Redesign R1/R2: data layer + calendar helper
**Focus:** build the data + core pieces the redesign UI needs.

**Done**
- Core `describeWindow(cal, window)` → per-day `vacation|extra|extra-holiday`
  for the calendar coloring. Tested. (R2)
- Data source settled: **cities from IBGE**, **municipal from the open dataset**
  (both static/public, no rate limit; the reference app dropped — hit Cloudflare
  rate limit). `scripts/import-cities-municipal.ts` baked all 27 UFs:
  `src/data/cities/{UF}.json` (5571 cities) + `src/data/municipal/{UF}.json`
  (3846 cities with municipal, keyed by IBGE code, 2024–2026). ~1.6 MB total.
- Lazy per-UF loaders (dynamic import, code-split): `brCities(uf)`,
  `brMunicipalHolidays(uf, ibge, from, to)`, and `countHolidays(nat, reg, mun)`
  with level-precedence dedupe. (R1)
- Tests: 54 green (added describe + local-data). Typecheck clean.

**Next:** the redesign UI — R3 chrome (theme toggle, wider layout, header info
button, footer), R4 form (city dropdown + live counter, drop old fields),
R5 Calcular + calendar result view.

---

## Session 14 — 2026-07-09 — First user test → Redesign v1 spec
**Focus:** capture the UX overhaul from the first hands-on test (no code yet).

**Done**
- `docs/REDESIGN.md` — full spec + ordered action plan (Phases R1–R6) for the 8
  requested changes, calendar color semantics, and new data needs.
- Decisions locked: dark-mode toggle (system default); wider/bigger layout;
  optional points always on (drop toggle); header info button → law link (drop
  on-screen hint); footer privacy + copyright; **city dropdown + municipal
  holidays + live Nac/Est/Mun counter**; drop "Dias de férias" (entitlement is
  the only days field, default 30); "Otimizar" → "Calcular"; **calendar result
  view** (azul=férias, roxo=extra, vermelho=extra-feriado) with scheme **tabs
  (5 RH presets) + custom input box** that re-calcs live.
- BACKLOG Epic R added (+ D4/D6/D7 for municipal/cities/counts); PROJECT_STATE
  and AI_CONTEXT updated. Target screenshots committed at repo root
  (`the reference screenshots`, `the reference screenshots`).

**Next:** execute Epic R starting at the data layer (R1).

---

## Session 13 — 2026-07-09 — Abono (sell-back) + deadline; compliance closed
**Focus:** finish the last CLT/RH rules (C4, C8).

**Done**
- C4 — `maxSellBackDays(policy, entitlement)` in `@feriadex/policies` (CLT = ⌊1/3⌋,
  PJ = 0). `SplitEditor` now takes entitlement + sell-back inputs (capped),
  derives "a programar" (scheduled) days, validates the cap with a pt-BR reason.
  Presets map to entitlement 30 + inferred abono.
- C8 — `to` field relabeled as the return deadline (+ hint); blocks are bound
  within `[from, to]`; `Optimizer` catches an unfittable block / empty result
  and shows "não cabe no prazo" instead of crashing.
- `docs/COMPLIANCE.md`: C4/C8 now ✅ — all CLT Art. 134 + RH rules + abono enforced.
- Tests: 47 green (added sell-back tests). Typecheck + build clean; new fields
  prerendered.

**Remaining is UX, not compliance:** visual calendar (E3), URL-share (E4),
shadcn (E5), eslint/CI (A2/A3), municipal holidays (D4).

---

## Session 12 — 2026-07-09 — Work-regime selector (CLT vs PJ)
**Focus:** the split/start rules are CLT-only; PJ organizes freely.

**Done**
- `@feriadex/policies`: added `PJ` policy (free — `maxPeriods=∞`, min blocks 1,
  no §3 start rule) and `BR_POLICIES = [CLT, PJ]` registry.
- `SplitEditor` now takes a `policy` prop; validation, pt-BR reasons, and preset
  dropdown are policy-driven (rule messages parametrized with `{n}`).
- `Optimizer`: regime dropdown (default CLT) drives the policy + `allowStart`;
  removed the standalone §3 checkbox (regime governs it); added a regime hint.
- i18n: `form.regime`, `regime.hint.clt/pj`; made split heading/valid neutral.
- `docs/COMPLIANCE.md` notes the CLT-vs-PJ distinction.
- Tests: 45 green (added PJ policy tests). Typecheck + build clean; regime
  prerendered.

---

## Session 11 — 2026-07-09 — CLT Art. 134 §3 start rule + compliance doc
**Focus:** enforce the legal start-day restriction the optimizer was ignoring.

**Done**
- `core/calendar/start-rule.ts` — generic `isAllowedStart(cal, date, blackoutDays=2)`:
  false if the day is a rest day or any of the next `blackoutDays` days is a
  holiday/DSR. Exported from core.
- `policies/.../start-rule.ts` — `cltStartAllowed(date, cal) = isAllowedStart(cal, date, 2)`;
  bound onto `CLT.vacationStartAllowed`. Signature `(startDate, cal)` matches
  `OptimizeOptions.allowStart`.
- `allowStart` gate threaded through `optimizeSingleBlock` and `solveSplit`;
  UI toggle "Respeitar regra CLT de início" (default on) in `Optimizer.tsx`.
- `docs/COMPLIANCE.md` — maps every CLT Art. 134 + RH rule to where it is
  enforced (and flags open items: sell-back C4, explicit deadline C8).
- Tests: 42 green (added core + policies start-rule tests). Typecheck + build clean.

**Note:** this was done partly by a parallel background agent; edits converged
on one signature `(startDate, cal)`. Deadline + abono pecuniário still open.

---

## Session 10 — 2026-07-09 — Form expansion + custom split editor
**Focus:** flesh out inputs and ship the differentiator UI (custom, rule-aware
parceling).

**Done (modularized the feature, one responsibility per file)**
- `features/optimizer/model.ts` — date/week helpers, `buildCalendar`, `parseParts`.
- `WorkingWeekPicker.tsx` (+ .module.css) — 7-day toggle.
- `SplitEditor.tsx` (+ .module.css) — preset dropdown that prefills a free
  editor (totalDays + parts), **live CLT validation** (`validateScheme` gate +
  pt-BR reasons), compute button disabled while invalid. Fulfils C6.
- `Optimizer.tsx` — composes state, working week, custom period (from/to),
  include-optional toggle, single-block optimize, and the split editor.
- i18n: added working-week/period/split/weekday keys.

**Verified:** `next build` clean (108 KB first load, new labels prerendered);
web typecheck clean; package tests still 35 green.

**Deferred:** city/municipal input, sell-back, visual calendar, URL-share,
shadcn, eslint/CI.

---

## Session 9 — 2026-07-09 — App shell + first UI
**Focus:** stand up the front-end and prove the pipeline renders in a browser.

**Done**
- `@feriadex/i18n` — minimal `t()` + pt-BR catalog (defers next-intl/routing).
- `@feriadex/config` — Tailwind preset (design tokens via CSS vars) + package.json.
- `@feriadex/holidays` — `BR_STATES` (27 UFs) for the selector.
- `apps/web` — Next.js App Router, **static export** (`output: 'export'`),
  Tailwind + CSS Modules + dark-mode tokens. `features/optimizer/Optimizer.tsx`
  (client): state + vacation-days → ranked windows; CLT preset dropdown →
  `solveSplit` plan. Layout/page prerendered pt-BR.

**Verified:** `next build` → `out/` (107 KB first load, prerendered text present
for SEO); typecheck clean (web + all packages); 35 tests still green.

**Deferred:** shadcn/ui, working-week/custom-period/sell-back inputs, custom
split editor, visual calendar, URL-share, eslint/CI. Tracked in BACKLOG.

**Run app:** `corepack pnpm --filter web dev`.

---

## Session 8 — 2026-07-09 — State holidays baked from open data
**Focus:** cover estadual holidays (I provide the data, user adds nothing).

**Decided**
- Source = **an open MIT dataset (see DATA_LICENSE.md)** (open, MIT, maintained, no key/cost).
  Evaluated alternatives (feriados.dev, feriadosapi.com, invertexto = paid/keyed;
  BrasilAPI = national-only; dadosbr = archived/stale).
- Consumption = **build-time importer → baked static JSON**, not a runtime API.
  Same pattern the reference app uses (their own curated backend DB), but static in the
  bundle (no server).

**Done**
- `scripts/import-estadual.ts` — downloads + normalizes estadual JSON to
  `src/data/estadual.json` (9 KB, 140 rows, 2024–2026).
- `brStateHolidays(uf, year)`, `stateHolidayCoverage()`, `brProviderFor(uf)`
  (merges computed national + baked state).
- `DATA_LICENSE.md` — MIT attribution + regeneration instructions.
- Tests: 35 passing (added estadual + provider). PE 2026 Revolução Pernambucana
  06/03 verified against the reference app ground truth. Typecheck clean.

**Open:** upstream estadual data stops at 2026 (G-H5); municipal deferred to the
app (chunked/lazy, G-H → Epic D4).

**Next:** app shell (Next static export) + first UI wired to the packages.

---

## Session 7 — 2026-07-09 — Computus + BR holiday generators
**Focus:** movable feasts and the national holiday data, still no backend.

**Done**
- `core/calendar/easter.ts` — `easterSunday(year)` (Gregorian Computus); exported.
  Validated against known years + 2026 movable dates (ground truth: the reference app
  Carnaval 2026 = Feb 16/17 → Easter Apr 5).
- Extended `Holiday` with `observance` (`official` | `optional`).
- `@feriadex/holidays` — `brNationalHolidays(year)` (fixed official + Good Friday
  official; Carnaval/Ash Wed/Corpus Christi optional; Consciência Negra from
  2024) and `brProvider` over a year range. All **computed**, no network/CORS —
  supersedes the JSON build-dataset plan (ADR #11 refined).
- Tests: 31 passing total (added easter + br-national). Typecheck clean on all
  three packages.
- End-to-end smoke (throwaway): 2026 official holidays → best 15-day window
  (Apr 18→May 2, 8 working days for 16 rest) and CLT 14+11+5 split (32 rest days
  for 30 vacation, 3 non-overlapping blocks). Sensible.

**Next:** app shell (Next static export + Tailwind/eslint config) wired to the
packages, then the first input→optimize→result UI.

---

## Session 6 — 2026-07-09 — First code: tooling + core engine
**Focus:** stand up the monorepo and build the tested core engine.

**Done**
- Monorepo tooling: root `package.json` (pnpm workspaces), `pnpm-workspace.yaml`,
  `turbo.json`, shared `packages/config/tsconfig/base.json`.
- `@feriadex/core` (zero runtime deps, pure): `calendar/date.ts` (TZ-safe UTC
  date seam), `calendar/calendar.ts` (working-week + holiday classification),
  `bridge/evaluate.ts` + `bridge/optimize.ts` (window evaluation + ranking by
  efficiency), `split/scheme.ts` (`validateScheme`) + `split/solve.ts` (greedy
  `solveSplit`), public `index.ts`.
- `@feriadex/policies`: `LaborPolicy` type + BR/CLT pack with RH presets.
- Tests: 23 passing (date, calendar, evaluate, optimize, split, CLT presets).
  Typecheck clean on both packages.

**Env note:** pnpm is not global here — use `corepack pnpm <cmd>` (Node 24 has
corepack). `pnpm -r` recursion needs pnpm on PATH; typecheck run per-package
via `tsc` for now.

**Next:** movable feasts (B3), holiday build dataset (Epic D), then the app
shell (Next static export) + UI.

---

## Session 5 — 2026-07-09 — Front-end-only scope + stack decisions
**Focus:** confirm the app is front-end only and lock the remaining build choices.

**Decided (ADR #9–#12)**
- **Front-end only MVP** — no backend, no runtime API. Next.js **static export**
  (SSG) to a CDN.
- **Styling:** Tailwind utilities + colocated CSS Modules; no inline CSS.
- **Holidays:** build-time static dataset (national + state); municipal via
  user-added custom holidays. No runtime fetch / no CORS.
- **Structure:** keep the monorepo (`packages/*` + `apps/web`).

**Docs synced:** ARCHITECTURE (stack table, §7 API deferred, ADRs), PROJECT_STATE
(decisions + next steps), KNOWLEDGE_GAPS (G-H1 resolved, G-H2 narrowed), BACKLOG
(Epic D → static dataset, E6 → static export/no API), CLAUDE.md stack.

**Next:** tooling config (pnpm+Turbo, tsconfig/eslint/tailwind, Next static app)
→ then `packages/core` engine + tests.

---

## Session 4 — 2026-07-09 — Scaffold & organization rule
**Focus:** create the folder skeleton and lock file organization to avoid a
later refactor.

**Done**
- Scaffolded the monorepo directory tree (empty `apps/web` + `packages/*` with
  README stubs and `.gitkeep`).
- Authored `docs/CONVENTIONS.md` as **rule #0**: modularity, feature modules,
  **no inline CSS** (Tailwind utilities + colocated `*.module.css`), naming,
  barrels, and a "where-does-this-file-go" map.
- Elevated it to golden rule #0 in `CLAUDE.md`; added to AI_CONTEXT invariants +
  doc map; synced ARCHITECTURE folder tree.

**Next:** answer open questions (styling approach, monorepo tooling, holiday
data scope, MVP persistence) → then tooling config → `packages/core`.

---

## Session 3 — 2026-07-09 — Consolidation & scope lock
**Focus:** finalize docs, lock MVP scope, tidy repo.

**Done**
  (English); repointed all references; **deleted `PLANO.md`**.
- Added a standard `.gitignore`.
- Locked MVP scope: **Portuguese-first (pt-BR), Brazil only**; English and other
  countries deferred (architecture keeps expansion additive).

**Next:** scaffold monorepo → build `packages/core` engine + tests.

---

## Session 2 — 2026-07-09 — Architecture & docs
**Focus:** define an internationally scalable architecture and lay down the
project's documentation baseline.

**Done**
- Chose target architecture: TS monorepo (pnpm+Turborepo), pure `packages/core`,
  pluggable `holidays`/`policies`/`i18n` so country logic is data, not code.
- Confirmed holiday data source = government/public APIs (BrasilAPI for BR);
  no runtime dependency on the reference app.
- Authored: `docs/ARCHITECTURE.md`, `docs/api/openapi.yaml` (REST design),
  `docs/AI_CONTEXT.md`, `docs/BACKLOG.md`, `docs/KNOWLEDGE_GAPS.md`,
  `docs/PROJECT_STATE.md`, this log, and repo `CLAUDE.md`.
- Established folder structure (ARCHITECTURE §4) to avoid later refactors.

**Decided**
- Own `/api/v1`, country-centric and cache-friendly.
- MVP persistence = URL-encoded state + localStorage; Postgres later.

**Open / next**
- Resolve municipal-holiday scope and preset-ownership model (KNOWLEDGE_GAPS).
- Next build step: scaffold monorepo → `packages/core` engine + tests.

---

## Session 1 — 2026-07-09 — Reverse-engineering the reference app
**Focus:** understand the product to be cloned; produce a plan.

**Done**
- Crawled the reference app (React CRA SPA); pulled and analyzed JS bundles.
- Recovered the domain model, API surface, and bridge/split algorithm
- Identified the key gap: the reference app's vacation splitting is fixed/generic and
  does not honor company (RH) or nuanced CLT rules.

**Decided**
- Feriadex starts as a functional clone (Brazil), then diverges on UX/UI and a
  **configurable, rule-aware split engine** as the differentiator
 .
- Data source will be government APIs (same class the reference app relies on).

**Output:** reverse-engineering notes + roadmap + split gap (now consolidated in

## Session — 2026-07-10 — overlap correctness + lint/CI
- **G-A3 period overlap (RESOLVED).** New pure core `bridge/overlap.ts`:
  `restSpan`, `windowsOverlap` (rest spans, incl. borrowed weekends/holidays),
  and `bestAssignment` (DFS+prune, one conflict-free window per period,
  max summed rest). `CalendarView` seeds its selection from it, shows the honest
  `Máx. possível`, and disables month options that collide with another period.
  +9 core tests (69 total green).
- **A2 ESLint.** Flat config in `@feriadex/config/eslint` (js+ts recommended,
  react-hooks, and a `no-restricted-syntax` guard banning inline `style`/`<style>`
  to enforce the no-inline-CSS golden rule). Background keeps a scoped exception
  (CSS custom-property forwarding only). Root `eslint.config.js`, `pnpm lint`.
- **A3 CI.** `.github/workflows/ci.yml` — typecheck + lint + test on PR/push.
- **Share button** moved next to the "Dias extras" badge (icon-only) + shared-URL
  hydration fix (apply URL params after mount).

## Session — 2026-07-13 — municipal data overhaul (D9)
- **Merged `cities/{UF}.json` into `municipal/{UF}.json`.** One file per UF
  now: `{ibge: {name, holidays: [{month, day, name}]}}`, covering all 5,571
  municipalities (not just the 3,846 with holiday data). `cities/` directory
  deleted; `brCities`/`brMunicipalHolidays` both read the same file via a new
  shared loader (`src/br/data-loader.ts`).
- **Dropped the year from holiday rows.** Old format repeated every entry
  once per fetched year (2024/2025/2026); new format stores `{month, day,
  name}` and expands to ISO dates on demand for whatever range the app
  requests. Checked all 27 UF files for city+month/day combos with
  conflicting names before collapsing — found exactly 3 (all in `SC.json`,
  all generic-vs-specific) — so the dedup rule (prefer the non-generic name)
  is safe. Net: 25,219 raw rows → 9,299 unique, -63%; combined dataset
  760 KB → 712 KB before the next fix below (vs. 1.57 MB old cities+municipal).
- **Bug caught during the rewrite:** `r.data.split("/")` (format `DD/MM/YYYY`)
  was destructured wrong, assigning the *year* into the `day` field. Fixed
  before any data shipped.
- **Correctness fix:** ~9.4% of the deduped rows were movable feasts (Sexta-
  feira Santa, Corpus Christi, Carnaval, Quarta de Cinzas) that some cities
  list as "municipal" — storing those as a fixed `{month, day}` would produce
  wrong dates in any year outside 2024–2026 (they shift with Easter). Dropped
  at generation time; they're already computed precisely at the national/
  facultative level via `@feriadex/core`'s Computus.
- **`CURATED` override map deleted** from `src/br/municipal.ts` — its ~7
  cities' entries are now folded into the generator script (survive a full
  regen) and live as plain rows in the regenerated JSON, same shape as
  everything else.
- **Delivery: webpack `import()` → `fetch()` of a static asset.** New
  `packages/holidays/scripts/copy-public-data.mjs` copies
  `src/data/municipal/*.json` into `apps/web/public/data/holidays/` as
  content-hashed files (`{UF}.{hash8}.json`) + a `manifest.json`, wired as
  `predev`/`prebuild` in `apps/web/package.json` (pnpm's npm-lifecycle
  pre-scripts — confirmed it fires automatically before `next dev`/`build`,
  including in the deploy workflow). Restores the "cache forever" property a
  webpack chunk gets for free, without needing GitHub Pages cache-control
  config. Confirmed via build output: no holiday data left in any `_next` JS
  chunk; it's all in `out/data/holidays/*.json` instead.
- Kept per-UF granularity (not per-município) and per-UF-not-per-city
  fetches: switching city within an already-loaded state still costs zero
  network requests.

## Session — 2026-07-13/14 — data path reorg + legal-basis audit
- **Data path reorg** (user-driven): moved municipal data from a shared
  top-level `src/data/municipal/` to `src/br/data/` — country-scoped, so a
  future `src/us/data/` (etc.) sits alongside without a shared dumping ground.
  Fixed all references: `import-cities-municipal.ts`'s `OUT`, `copy-public-
  data.mjs`'s `SRC`, `br-local.test.ts`'s `DATA_DIR`. No app-facing change —
  the public-serving path (`/data/holidays/...`) is unrelated to where the
  package keeps its own source.
- **Legal-basis research for every national + state holiday.** Delegated to
  4 parallel research agents (national; and 3 state groups) with explicit
  "verify via search, don't fabricate a law number" instructions. Findings
  applied to `national.ts`/`estadual.ts`: each holiday's `name` now carries
  its establishing law, e.g. `"Tiradentes (Lei nº 10.607/2002)"`, matching
  the citation style already used for a couple of curated municipal entries.
  Notable non-obvious findings:
  - Brazil has **no single law listing all national holidays** — Lei nº
    662/1949 is the core list (amended by Lei nº 10.607/2002 for Tiradentes/
    Finados); Nossa Senhora Aparecida (Lei 6.802/1980) and Consciência Negra
    (Lei 14.759/2023) are separate standalone laws.
  - **Sexta-feira Santa isn't a national holiday by law at all** — it's a
    municipal "feriado religioso" under Lei nº 9.093/1995 art. 2º, adopted
    almost everywhere by local tradition. Kept as official (matches practice)
    but the citation was replaced with an accurate description instead of a
    fabricated national-law reference.
  - **Carnaval/Cinzas/Corpus Christi have no permanent law** — federal civil
    service sets them via an annual Portaria (MGI) that changes number every
    year; deliberately not hardcoded (would go stale).
  - **4 state-table entries were factually wrong, not just uncited** — found
    during the audit, not something the original owner-provided list flagged:
    - PE: modeled as "first Sunday of March"; that law was revoked in 2017 —
      current law fixes Data Magna on a plain **March 6**. Changed the data
      and deleted the now-unused movable-rule mechanism from `estadual.ts`.
    - PB: "Memória de João Pessoa" (Jul 26) was abolished in 2015/2016,
      replaced by "Fundação do Estado e N. Sra. das Neves" (Aug 5). Removed.
    - PI: "Batalha do Jenipapo" (Mar 13) was **never** an actual holiday
      (federal law caps 1 civil holiday/state; Piauí's is Oct 19) — removed.
    - RO: "Dia do Evangélico" (Jun 18) was declared **unconstitutional** by
      the STF in 2020 (ADI 3940) — removed.
  - A few citations (BA, CE, MG, SE, AP, RR) turned out to be **state
    constitution articles**, not ordinary laws — cited as "Constituição
    Estadual, art. X" rather than forced into a "Lei nº" format.
  - Two entries (AL's São João/São Pedro) legally bind only the public sector
    per Justiça do Trabalho rulings, not commerce/private employers — kept
    as official (matches existing data model) with that caveat as a
    `description`.
  - Confidence varies per entry (some only confirmed via consistent secondary
    sources, not a directly-fetched primary gazette text) — full sourcing
    notes are in the research, condensed guidance now lives in
    `docs/KNOWLEDGE_GAPS.md` G-H3/G-H5.
- Updated `br-national.test.ts`/`br-estadual.test.ts` for the new names/dates;
  added a test asserting the 3 removed entries (PB/PI/RO) no longer emit.
  70 tests green, typecheck/lint/build clean.

## Session — 2026-07-14 — globally-optimal split solver + localStorage recents
- **C5: split solver.** `solveSplit` replaced its greedy largest-block-first
  placement with a true combinatorial search: candidates per block length are
  ranked by `totalRestDays` (not efficiency — the previous ranking function,
  reused for a different objective, was part of why greedy under-performed),
  capped adaptively (`max(8, 60/blockCount)`) for speed, fed into the same
  `bestAssignment` DFS+bound already built for the calendar's overlap-free
  placement (G-A3) — with an uncapped fallback so the cap can only cost
  optimality in a vanishingly rare edge case, never feasibility. A shared
  `candidateCache` (block length → ranked candidates) threads through
  `bestSplit`'s partition loop, cutting its test runtime from ~700ms to
  ~360ms by not recomputing shared lengths per partition.
  - Also fixed `buildSchemes` (the CLT scheme-tab ranking in
    `apps/web/features/optimizer/model.ts`) — it ranked partitions by an
    independent per-block sum (documented as an approximation, same root
    cause as the pre-G-A3 "Máx. possível" bug) instead of the true
    non-overlapping total. Now calls `solveSplit` per partition (banco de
    horas included as a block, since it competes for the same calendar) with
    a shared cache, so tab ordering matches what the calendar can actually
    achieve.
  - Added a regression test proving the fix: one holiday creates a single
    best 4-day window that collides with a 1-day block's best pick; the old
    greedy algorithm (reproduced inline to verify, then deleted) got total
    rest 6, the new solver gets 10 by swapping the 4-day block to an
    equally-good alternate elsewhere.
  - Deadline handling (the other half of C5) was already structurally
    enforced — every candidate is generated within `[from, to]` — confirmed
    unchanged, no separate feature needed.
- **E4: localStorage recents.** New `apps/web/lib/recents.ts`
  (load/save/remove, capped at 8, dedupes an identical study by bumping it to
  the front) + `RecentStudies.tsx` (chip row, click to reapply, × to
  remove). Saved automatically when the user shares (reuses the existing
  `Study` object from `copyLink`). Reapplying required two fixes to the
  existing share-restore plumbing, since it was built for a one-time
  initial URL restore, not repeated re-application:
  - `SplitEditor`'s "seed once" `useRef` guard would only apply `initial`
    the very first time — removed it; `initial` is a fresh object reference
    on every restore already, so depending on that reference is sufficient
    and correctly re-fires on a second/third recent without re-seeding on
    unrelated re-renders.
  - The scheme-tab `div`-matching effect's `appliedDiv` ref was similarly
    "consume once forever" — moved its reset into the new shared
    `applyStudy` helper (factored out of the old URL-only mount effect, now
    used by both the URL restore and "apply a recent" click), so each
    restore gets its own one-shot match attempt.
  - Verified empty-recents render matches server and client (no
    "Estudos recentes" section in the initial HTML), so there's no
    hydration mismatch — recents load client-side, after mount, same
    pattern as the URL-restore fix from an earlier session.
- 71 tests green (was 71 already; net +1 for the C5 regression test, minus
  1 stale assertion fixed for a user-made rename), typecheck/lint/build clean.

## Session — 2026-07-14 (cont.) — F1 heatmap + F2 calendar export
- **F1: annual efficiency heatmap.** `computePeriods` now also returns
  `allWindows` (every candidate start date for a block length, not just the
  by-month best) — reuses the scan it already runs, no extra computation.
  Extracted the month-grid shell (`MonthGrid.tsx`/`.module.css`: label,
  weekday header, empty-cell alignment, the `Balloon` tooltip) out of
  `CalendarView` so both it and the new `HeatmapView` share layout without
  sharing day-cell styling/interaction (they differ enough — plan colors +
  holiday-name balloon vs. efficiency colors + value tooltip — that only the
  shell was worth sharing). `HeatmapView` renders the whole `[from, to]`
  range for the active period's block length, color-coded by total rest.
  Scoped down from "interactive" (click a day to select it) to read-only
  with a tap/click tooltip, by explicit owner choice — avoids refactoring
  `CalendarView`'s selection state (currently "index into the by-month
  list") to "an arbitrary window," which click-to-select from a heatmap
  would have required.
  - Color ramp: consulted the dataviz skill (sequential ramp = one hue,
    light→dark, checked with `--ordinal`, not the categorical validator —
    that fails by design on a sequential ramp). Landed on a 4-step green
    ramp per theme after a few iterations (adjacent ΔL ≥0.06, light end
    ≥2:1 against the surface): light `#22c55e→#16a34a→#15803d→#14532d`,
    dark `#166534→#15803d→#16a34a→#22c55e` (anchor flips per the skill's
    dark-mode guidance — brightest = most prominent against a dark surface).
  - Toggle button ("Ver mapa de calor"/"Ver plano escolhido") swaps the
    month-picker+result block for the heatmap, per active period tab.
- **F2: Google Calendar + .ics export.** New `apps/web/lib/calendarExport.ts`
  — `toGoogleCalendarUrl` (Google's event-creation URL, no API/auth) and
  `toIcsText` (minimal valid RFC 5545 VCALENDAR, one VEVENT per period,
  proper field escaping). Both use the *exclusive* end-date convention
  (day after the last day) both Google and the .ics all-day-event spec
  require. Exports the full **rest span** (`core`'s `restSpan` — booked days
  + the free days they bridge), not just the booked block, since that's what
  the person actually experiences as "I'm off." Two icon buttons next to the
  existing share icon: Google Calendar acts on the current period (only one
  event fits in that URL scheme); the .ics button bundles every period into
  one file when there's more than one, so there's no separate "download all"
  control to add.
  - Added `apps/web/lib/calendarExport.test.ts` (4 tests, pure date-math and
    escaping) — first test file under `apps/web`; picked up automatically by
    the existing root `vitest run` with zero config changes (no vitest.config
    exists, so it already scans the whole workspace).
- Fixed 2 stale test assertions along the way for names the user had
  manually simplified in `national.ts` since the last session ("Véspera de
  Carnaval (segunda)" → "Véspera de Carnaval", "Carnaval (terça)" →
  "Carnaval").
- 75 tests green, typecheck/lint/build clean. Confirmed via `grep` that no
  holiday data leaked into JS chunks (unrelated to this session's work, but
  re-verified after the CalendarView refactor touched a lot of surface).
- **Not verified interactively**: no browser-automation tool is available in
  this environment, so the heatmap toggle/tooltip and the two export buttons
  were verified by build/typecheck/lint/unit-test and a dev-server health
  check (loads, no console/server errors) — not by actually clicking through
  them in a real browser. Recommended the user try it locally and report
  back before considering this fully done.

## Session — 2026-12-10 — BR date input + modern background
**Done**
- **Date fields always `DD/MM/AAAA`.** Native `<input type="date">` renders in
  the browser/OS locale (ignores `lang="pt-BR"`), so US users of the browser
  saw `MM/DD/YYYY`. New `components/DateField` (masked text input + calendar
  button that opens the native picker via `showPicker()`); emits ISO only for
  complete, real dates. Helpers in `lib/brDate.ts` (`brDate`, `parseBrDate`,
  `maskBrDate`, validated through core's `toUTC`/`toISO`) + 4 tests.
  `model.ts` re-exports `brDate`. i18n: `form.datePlaceholder`, `form.openCalendar`.
- **Background redesigned**: palms/sun/moon/clouds removed; now a mesh
  gradient (two accent/violet glows) under a top-faded dot grid, pure CSS,
  theme tokens `--dot`/`--glow-a`/`--glow-b` in `globals.css`. Dropped the
  ESLint inline-style exception for `Background.tsx` (no longer needed).
- **Less formal look**: `components/Hero` (short headline with accent→warm
  gradient text + subtitle; the long `app.tagline` moved into a "Como
  funciona?" `<details>`, still used for SEO metadata). **Outfit** font via
  `next/font` (`lib/fonts.ts`, self-hosted at build — no runtime request).
  New `--warm` token (orange `#f97316` / `#fb923c`); second background glow
  is now warm. `features/optimizer/ResultHighlight` shows the gain big
  ("+N dias de folga de graça 🎉" + vacation vs rest days) with a pop-in
  animation (off under reduced motion); replaces the red "Dias extras" badge
  (`cal.extrasBadge` removed).
- Tweaks: hero title/subtitle smaller + `text-wrap: balance`; "Como
  funciona?" moved to the header (`components/HowItWorks`, popover anchored to
  the header actions row). "Máx. possível" badge removed (`cal.maxLabel`
  dropped) — the `ResultHighlight` card covers it. Share / Google Calendar /
  .ics buttons enlarged with tinted fill + border, solid accent on hover.
- Site container widened `max-w-4xl` → `max-w-6xl` so the hero fits one
  line on desktop (measured Outfit 800: title ≈ 21× font-size wide → title
  `clamp(1.75rem, 4.4vw, 3rem)`); `text-wrap: balance` reverted. Checked via
  headless-Chrome screenshots at 1440/1100/390px.
- Hero spacing: one `--hero-space` (`clamp(2rem, 5vw, 3rem)`) drives top
  padding, title↔subtitle gap and bottom padding (no card/border/background);
  `text-box: trim-both cap alphabetic` removes line-height leading so the gaps
  measure equal (Chrome: 51px desktop, 34px mobile).
- Title emoji removed; "Como funciona" button gets an info icon (no "?").
- **Review / hardening** (verified by loading crafted links in headless Chrome):
  - `?de=foo` crashed the whole app ("Application error"); `?de=2026-13-45`
    was accepted; `?de=1900-01-01&ate=9999-12-31` and `?dias=100000` froze the
    tab (a shared link could hang whoever opened it). `parseStudy` now
    validates every param (real ISO dates, known UF, bounded integers, capped
    `exc`); stored recents go through the same parser; bounds live in
    `apps/web/lib/limits.ts`. Optimizer refuses reversed or >2-year windows
    with a pt-BR message; SplitEditor caps available days / banco / blocks.
  - Free-mode with many blocks froze the tab (exponential `bestAssignment`) →
    `MAX_BLOCKS = 5`; algorithmic fix logged in PROJECT_STATE next steps.
  - `window.open` for Google Calendar now passes `noopener,noreferrer`;
    `showPicker()` wrapped in try/catch.
  - +5 `share.test.ts` tests (84 total; 1 pre-existing failure).
- Container reverted to `max-w-4xl` (owner preferred the narrower sides).
- **Shared link lost the chosen months.** Links only carried inputs, so on
  open the app re-picked the automatic best assignment (e.g. P1 = Março
  instead of the user's Agosto). New `ini` param = start date of the window
  chosen per period (`Study.picks`, validated ISO, ≤ MAX_BLOCKS+1);
  CalendarView applies it once the restored periods match, then clears it.
  Also stored in recents. Verified end-to-end by driving Chrome via CDP
  against the dev server (pick Ago/Fev → copy → reopen → Ago/Fev).
- Recents chips show "Cidade/UF" when a city was chosen: `RecentStudy.cityName`
  captured at save time (city lists load async per UF); state name otherwise.
- Tab title "Feriadex – Multiplique suas férias" (`app.pageTitle`, also OG/Twitter).
- Dot grid replaced by tiled vacation doodles (`components/Background.doodles.svg`,
  line art used as a CSS mask; colour/strength from `--doodle` token).
- **Mobile date picker fix**: the calendar icon called `showPicker()` on a
  hidden 1px `pointer-events:none` input — iOS Safari / some Android ignore
  that, and the try/catch hid it. Now a transparent native date input sits
  over the icon: on `pointer: coarse` it takes the tap (OS picker); otherwise
  it lets clicks through to the icon button, which calls `showPicker()`
  (a first version without the split made desktop clicks on the icon centre
  land in the input's text area and do nothing). Verified desktop click +
  mobile touch emulation on an isolated build.
- Fixed the stale São Jorge assertion in `br-estadual.test.ts` (commit
  `c48f605` had moved the law from `name` to `description`). 85/85 green.
- Docs audit: README, AI_CONTEXT, PROJECT_STATE, ARCHITECTURE §4,
  CONVENTIONS (fonts via `next/font`, colocated asset rule, limits home),
  BACKLOG (E4 `ini`, new E7 `bestAssignment`), KNOWLEDGE_GAPS brought current.
## Session — 2026-12-14 — banco de horas: attach + date rules

Owner request: a 1-day banco (birthday day off, usable any day of February)
showed up as a separate 3rd period and in July. Two asks: (1) restrict when
banco days may be used; (2) merge free banco days into a vacation period.

- **Core** (pure, +12 tests in `test/banco.test.ts`):
  - `calendar/date-rule.ts` — `DateRule` (`any` · `month` · `range` ·
    `dates`) + `ruleAllows`.
  - `bridge/banco.ts` — `attachExtraDays` (best before/after split around a
    window's rest span; extra days only on working days; rest unlocked beyond
    them counts) and `extraDaysBlocks` (own block of N working days, rest days
    inside free). Fixes the old behaviour where banco was N *calendar* days
    (a Fri–Sun block "spent" 3 banco days).
  - `split/extra-plan.ts` — `rankExtraPlans` (each placement solved with
    `bestAssignment`) + `chooseExtraPlan`; `ExtraMode`.
  - `solveSplit`/`bestSplit` take `extra` (+ `extraCache`) so scheme ranking
    includes the banco placement. `VacationWindow.extraDates`, DayKind
    `extra-day`.
- **Finding**: by raw total rest a separate day almost always wins (Fri +
  weekend = 3 vs +1 attached), so a pure "best total" auto would keep
  producing the 3rd period. `auto` therefore prefers attaching when it fits,
  falls back to separate; the result shows every placement with its total
  ("Banco de horas: Período 1 31 · Período 2 30 · Separado 34") to switch.
- **Web**: `BancoEditor` (mode + rule; month select, range DateFields, date
  list with chips; `MAX_BANCO_DATES`), `computeBancoOptions` /
  `periodsForTarget` in model, banco tab "Banco", orange `--warm` days +
  legend, summary "Banco dd/mm", "Tirando X dias de férias + N de banco",
  Retorno after the last booked day. Share params `bm`/`bq`/`bp` (+5 tests);
  restored placement waits for its month picks.
- Verified on an isolated static build via CDP: owner's PE/Recife link →
  auto attaches to P1; `bq=m_2` → attaches to P2 in Feb; `bm=s` → separate;
  `bp` restores; specific-dates rule; mobile layout. 100/100 tests, typecheck
  + lint clean.
- **Owner follow-up (same day)**: simplified. Modes are now only "Junto às
  férias" (= the former auto: attach, fall back to separate) and "Separado";
  rules only "Qualquer data" / "Mês específico" (range/dates removed from UI
  and URL; core `DateRule` keeps them). The placement chips in the result
  were replaced by a "Ativar no período 1/2/3" radio next to the month
  (disabled where it can't fit; default = suggested period). Headline fixed:
  "+N dias de folga" = rest − vacation days (banco days count as gained; it
  showed +10 instead of +11). `bm` is now just `s`; `bq` only `m_<n>`.

## Session — 2026-12-14 (cont.) — holiday law → description

- Rule: the law/decree that sets a holiday is always `description`, never
  part of `name`. Fixed national "Confraternização Universal" and "Dia da
  Consciência Negra"; municipal data now supports `description`
  (`HolidayRow`, `brMunicipalHolidays` passes it through) and 17 source names
  with a law tail were split (`scripts/split-law.ts`, also used by the
  importer so a re-run keeps it). Guard test: no holiday name cites a law.
- Researched laws: Recife — Lei nº 9.777/1967 (São João, N. Sra. do Carmo,
  N. Sra. da Conceição; Prefeitura do Recife). São Paulo — Lei nº
  14.485/2007 consolidates (25/01, Finados, 20/11 — the latter from Lei nº
  13.707/2004). Rio — Lei nº 5.146/2010 consolidates (20/01 São Sebastião;
  the old "Lei nº 1.271/1988" could not be confirmed as the holiday law).
  Campos dos Goytacazes — no municipal law found; 15/01 and 06/08 kept
  (TJRJ holiday table), 28/03 removed (only a commemoration in the Lei
  Orgânica).
- Importer: curated cities now REPLACE the source rows (before, a source
  name won over the curated one) and carry descriptions.

## Session — 2026-12-14 (cont.) — holiday data plan, "Meus feriados"

- Agreed a data-quality plan (BACKLOG D10–D19, easiest → costliest).
- Done this session: D11 "Reportar" link (GitHub issue prefilled with
  city/UF, `lib/report.ts`, `REPO_URL` in `lib/site.ts`); D12 confidence
  badge (`holidayConfidence` in `packages/holidays/src/br/confidence.ts`:
  law-like description → verified, generic "Feriado Municipal" → unknown,
  else community); D13 "Meus feriados" tab (`CustomHolidays.tsx`,
  `lib/customHolidays.ts`: validated/deduped/capped entries, yearly
  expansion incl. Feb 29 only in leap years, localStorage, share param
  `meus=2027-06-12*~Nome|…` merged into the browser list on open; core
  `Holiday.level` gains `custom`; `HolidaySets.custom` feeds the calendar).
- Verified on an isolated build via CDP (Recife): badges, report URL, add
  a yearly Friday holiday → +10 → +11, survives reload, delete → back to
  +10. 108 tests, typecheck + lint clean.
- D14: no "feriados-dev-oss" project exists; joaopbini's provenance is
  "diversas fontes da web" (+ paid Feriados API); feriadosdobrasil.github.io
  (~103 hand-researched cities) noted as D19 seed.
- D15: state audit of all 27 UFs (3 research agents, cross-checked against
  state decrees / TRE-TRF-TJ calendars / legislative portals). Results and
  sources in KNOWLEDGE_GAPS G-H5. `estadual.ts` gains Easter-relative rules
  (ES +8, RJ/GO Carnaval −47), `onSunday` (SC) and `servantsOnly` (GO →
  emitted optional, routed to Facultativos in `loadHolidays`); PR 19/12
  added as optional (public offices only). 112 tests.

## Session — 2026-12-14 (cont.) — D16 movable municipal, D17 refresh job

- Verified a full importer re-run is lossless first (OUT_DIR to scratch +
  diff): only 4 RJ hand edits and 1 IBGE rename (Governador Edison Lobão →
  Ribeirãozinho do Maranhão) differed; hand edits moved into `CURATED`.
- D16: `HolidayRow` is `{month, day} | {easter}`; `brMunicipalHolidays`
  expands Easter offsets per year; importer computes the offset from each
  source date and keeps it only if it matches the feast (dropped 3 bad rows:
  two Quartas de Cinzas at −31, a Corpus Christi at +75). SP (Lei
  14.485/2007) and Recife (Lei 9.777/1967) curated with Sexta-feira Santa /
  Corpus Christi. Corpus Christi now shows as municipal (official) in SP
  instead of facultativo.
- D17: rolling YEARS window; monthly `holidays-refresh.yml` (Node 24, runs
  tests, opens a PR via gh). PE.json/RJ.json are now compact like the other
  UFs (the pretty-printing came from a past manual edit).
- Note: behind this machine's TLS-inspecting proxy the importer needs
  `node --use-system-ca`.
- D18 dropped: no BCB open dataset of Brazilian municipal holidays exists
  (Olinda SML covers AR/UY/PY only); FEBRABAN has no open download. The
  suggestion came from a pasted AI answer — verify sources before planning.

## Session — 2026-12-14 (cont.) — D19 RJ municipal research

- Owner chose to start D19 with RJ, PE, SP (in that order). RJ: 90 cities
  (Rio and Campos already curated) researched by 5 agents, mainly from the
  TJRJ per-region holiday tables (calend_N_nurc.pdf, N=2..11; the old
  calend_6 link redirects) plus municipal law PDFs. Results as TSV, merged
  by a script into `packages/holidays/scripts/curated/RJ.json` (new: the
  importer reads `scripts/curated/{UF}.json`, which keeps `source` and
  `confidence` per holiday as an audit trail; only name/date/description
  ship). Rules: KEEP/ADD with high/medium confidence enter; low-confidence
  ADDs are skipped; REMOVE only with positive evidence (5 removals based
  only on absence from the TJRJ table were kept); unconfirmed entries stay.
- Result RJ: generic "Feriado Municipal" 157 → 26, with law 1 → 108, 22
  removals (20 duplicates of the state São Jorge 23/04, Itaguaí 02/04 —
  Seropédica's —, Nova Friburgo 18/05 → 16/05), 31 additions.
- Side finds added to the state table: RJ Corpus Christi (Lei 11.002/2025,
  STF ADI 7898) and MA Corpus Christi (Lei 11.539/2021).
- `holidayConfidence` treats "Deliberação" as a law.
- Owner asked for extra care on Quissamã, Campos, Nova Friburgo, Macaé
  (official sources read directly):
  - Quissamã: Decreto 2/1990 instituted 04/01 and 17/02; the scanned
    Decreto 25/1991 rewrote its art. 3º to "12 de Junho Plebiscito da
    Emancipação" → 04/01 is no longer a holiday. Corpus Christi by Decreto
    19/1991.
  - Nova Friburgo (pmnf.rj.gov.br): 16/05 (Resolução 820/1967), Carnaval
    (Res. 174/1951), Corpus Christi (Res. 145/1951); São João Batista (Lei
    2.765/1995) is observed on the Sunday before 24/06 → never a weekday,
    left out (the old 24/06 entry was wrong).
  - Macaé: 24/06 and 29/07 (Deliberação 513/1975; TJRJ + secondary).
  - Campos: 15/01, 06/08, Sexta-feira da Paixão, Corpus Christi — Lei
    5.430/1993 art. 1º as rewritten by Lei 8.228/2011 (text seen only via a
    search snippet; leis.org blocks fetches). Lei 8.441/2013 cited by
    calendar sites, unverified.
  - `scripts/curated/RJ.json` is now the source of truth for RJ (the TSV
    merge step is done; the 6 RJ cities in the inline CURATED moved there).
    `holidayConfidence` also accepts "Resolução".

## Session — 2026-12-14 (cont.) — D19 PE municipal

- TJPE publishes "Feriados Oficiais nas Comarcas de Pernambuco" (updated
  14/01/2026) as one HTML page with every comarca and attached town:
  parsed it into a baseline for 151 cities (dates/names, medium confidence;
  description "Consta na relação de feriados do TJPE; lei não identificada"
  when no law). Generic entries absent from the court list were removed;
  named ones absent were kept. Rule-based dates ("2ª segunda-feira de…")
  left out → new BACKLOG D20.
- 8 agents: 2 for the 34 cities outside the list (nothing confirmable —
  AMUPE gazette behind Cloudflare, prefeitura PDFs 403), 6 for laws of the
  151 (26 laws found). The session's shared web-search budget (200) ran
  out mid-run; 3 law agents were stopped to avoid wasted tokens.
- Applied sourced fixes: Caruaru 29/06 removed (Lei 7.333/2024 revoked Lei
  3.564/1993); Cabrobó 24/06 and Carpina 13/06 added; Paudalho Divino
  Espírito Santo = Easter + 50 (Lei 877/2018). Recife moved from the inline
  CURATED list into scripts/curated/PE.json.
- Suspicious TJPE entries kept but noted: Goiana 27/10 "Cosme e Damião"
  (feast is 27/09; mirrors Igarassu's list), Gravatá 15/03 (looks like Chã
  Grande's), Limoeiro 06/04 vs 27/07, Mirandiba 28/01, Orocó 20/01/20/12
  names, João Alfredo 10/10.
- Result PE: generic 276 → 16; cities with no holiday 45 → 26; with law
  4 → 26; 406 entries backed by the TJPE list.

## Session — 2026-12-15 — custom domain

- Owner bought feriadex.com; the site loaded unstyled because the deploy
  still built with NEXT_PUBLIC_BASE_PATH=/feriadex (assets requested at
  /feriadex/_next/...). Removed it from deploy.yml, SITE_URL default →
  https://feriadex.com (canonical/OG/sitemap/robots), added public/CNAME.
- README rewritten in pt-BR and brought up to date (live URL, 114 tests,
  state/municipal data, monthly refresh). CLAUDE.md and CONVENTIONS record
  the exception: root README in pt-BR, every other doc in English.

## Session — 2026-12-21 — regime selector (PJ | CLT | Servidor)

- Tester feedback: the CLT on/off toggle became a 3-way segmented control
  (`components/Segmented.tsx`, 8px radius): PJ | CLT | Servidor.
  `lib/regime.ts` maps each to a policy and to the header law
  (13.467/2017 for PJ/CLT, 8.112/1990 for Servidor); `lib/regimeStore.ts`
  (useSyncExternalStore) lets the server-rendered header follow the form
  (`components/LawLink.tsx`).
- New policy pack `SERVIDOR` (Lei 8.112/1990 art. 77): up to 3 periods, no
  minimum, no sell-back, no §3 start rule. Uses the free block editor,
  capped at `policy.maxPeriods` (blocks trimmed when switching from PJ).
- `Holiday.audience = "servants"` (core type): GO statute days, PR 19/12 and
  a new national facultativo Dia do Servidor Público (28/10, art. 236; the
  description warns the day off may be moved). `loadHolidays(..., servant)`
  drops them for PJ/CLT; for Servidor they're facultativos (checked,
  uncheckable). A state facultativo replaces a national one on the same
  date (GO Carnaval / 28/10), so no date is listed twice.
- Share: `reg=pj|clt|fp`; old links with `clt=1/0` still parse.
- Copy made regime-neutral: tagline, "Como funciona" now lists the 3
  regimes, InfoTips, README, COMPLIANCE (new Servidor table), BACKLOG F4 done.
- 119 tests; typecheck + lint clean; isolated build checked in headless
  Chrome (GO CLT 4 facultativos → Servidor 7, PR Servidor shows 28/10 and
  19/12, header law switches, old clt=1 link restores CLT).
- Follow-up: state picker shows "UF | Nome", sorted by UF. Servidor gets
  "Dias disponíveis" as 30 / Outro valor (no abono): new
  `LaborPolicy.annualDays` (CLT/Servidor 30, PJ none → free number).
- Servants-only audit of all 27 state statutes (3 research agents): added
  SE 24/10 + 28/10 (Lei 2.148/1977 art. 249), RO 28/10 (LC 68/1992 art.
  279), DF 28/10 (LC 840/2011 art. 278); PR 19/12 description now says the
  law authorizes a decree-dated ponto facultativo. RJ, SP, ES, MG and the
  others only "commemorate" 28/10 (yearly decree) → nothing added. AP/TO
  unverified (G-H5). 121 tests.
- Servidor categories (research agent, official texts): estatutário menu
  30 (8.112) / 45 docentes federais (Lei 12.772 art. 36) / 60 magistratura
  e MP (LOMAN art. 66, LC 75 art. 220) / 20+20 raios X (art. 79) / 25 dias
  úteis MG (Lei 869/1952 art. 152, Decreto 44.693/2007) / outro. New policy
  fields `suggestMinBlockDays`, `fixedParts`, `blockPerSlice`,
  `countsWorkingDays`; core `splitRange` and `optimizeSingleBlock({unit:
  "working"})` + `workingSpan` (rest days inside a working-day block are
  colored as free; headline says "dias úteis"). Servidor now gets ranked
  scheme tabs (blocks ≥5) plus "Montar o meu".
- Bond Estatutário | Celetista (`fpc` = CLT policy + law; servants-only days
  listed unchecked, `optIn`/`inc`; for a celetista the general national
  facultativo wins over a same-date state servants-only one, e.g. GO
  Carnaval). Share adds `cat` (menu id) and `mb` (own blocks).
- Open: G-P4 (art. 78 §1 abono reading), G-P5 (PEC 38/2025). 138 tests;
  isolated build checked in headless Chrome.
- Layout: split editor in two lines — line 1 Dias disponíveis · Banco ·
  Dividir em · scheme tabs; line 2 "Sugestões | Montar o meu" (servidor) and
  the hand-built blocks (PJ / own), inline "Bloco N [x]". "Como funciona"
  now has summary, 4 steps, rules per regime and a privacy note.
- Review pass (2 independent reviewers) — fixed: recents dropped `optIn` /
  `entitlement` / `ownBlocks` and read old `clt` entries as CLT; a
  servants-only day unchecked as estatutário couldn't be re-checked as
  celetista; re-clicking "Servidor" reset celetista; a restored split was
  matched against the previous settings and any recompute reset it (now
  matched once the restored config arrives, and the selection resets only
  when the ranked list changes); a selected scheme past the 6-tab cap was
  hidden; off-by-default dates also hid a general holiday on the same date;
  `Segmented` is now a proper radio group (roving tabindex, arrow keys);
  `validateScheme` enforces `fixedParts` (raios X [40] invalid);
  `optimizeSingleBlock` guards the length; 28/10 description no longer
  names a year. 140 tests.

## Session — 2026-12-21 — D20 weekday rules

- Committed the regime work (5009455).
- Municipal rows gain `{month, nth, weekday, offset?}` (nth weekday of a
  month, -1 = last, + offset days). Core `nthWeekdayOfMonth`; holidays
  `rowDate` (row-date.ts) used by `brMunicipalHolidays`; importer types,
  curated-file mapping and ordering; copy-public-data validator.
- From the TJPE list: Gameleira (2ª segunda de janeiro), Macaparana (3ª
  segunda de novembro), Palmares (3ª segunda de julho, Dia dos
  Comerciários), Primavera (2ª segunda de novembro), Joaquim Nabuco (última
  sexta de setembro), Escada (segunda após o 3º domingo de novembro), São
  Vicente Férrer (segunda após o último fim de semana de novembro),
  Tuparetama (Sagrado Coração, Easter + 68), Vertentes (Quinta-feira Santa,
  Corpus Christi). RJ: Porciúncula Dia do Evangélico (última sexta de
  setembro, Lei 2.818/2026). Name fixes: Primavera "- Dia…", Vertentes
  "(continuação na próxima página)". Data JSON patched for those cities
  exactly as the importer would write them (curated rows replace source).

## Session — 2026-12-21 — J1 privacy, terms, LGPD consent

- Real privacy policy (no server/accounts; localStorage keys; share URL
  contents; GitHub Pages / Google Agenda / GitHub issues as third parties;
  no cookies/analytics/ads today; LGPD art. 18 rights; contact via GitHub
  issues — the owner's email is deliberately not published) and terms of
  use (informative tool, not legal advice, holiday data caveats, no
  warranty, Brazilian law). Content in `packages/i18n/src/legal/pt-BR.ts`
  (`legal("privacy" | "terms")`), rendered by `features/legal/LegalPage`.
  Footer: Privacidade · Termos · (Preferências de privacidade). Sitemap
  adds /termos.
- Consent: categories come from build env (`NEXT_PUBLIC_GA_ID`,
  `NEXT_PUBLIC_ADSENSE_CLIENT`); none set → no banner. Banner with equal
  Recusar / Personalizar / Aceitar, stored as `feriadex:consent` {v,
  analytics, ads}; `CONSENT_VERSION` bump re-asks; `ConsentGate` renders a
  script only after "yes". Checked in headless Chrome with a test GA id.
- 145 tests.

## Session — 2026-12-21 — SEO quick pass

- Committed D20 + J1 (d5ea65d).
- `lib/seo.ts` `pageMetadata({title, description, path})`: canonical and
  per-page OG/Twitter (privacy/terms no longer echo the home). Title
  "Feriadex – Feriados e as melhores datas para tirar férias" (the tab
  title changes too), 155-char description, extra keywords.
- Images: `og.png` 1200×630 (generated from the logo, Noto Sans),
  `summary_large_image`; square `icon-192/512`, `apple-touch-icon`,
  `favicon.ico` (the original `icon.png` is 609×510); header logo WebP via
  `<picture>` with `logo-480.png` fallback and width/height; removed the
  unused `background.png` (1.9 MB).
- `app/manifest.ts`, theme-color (light/dark), sitemap lastmod +
  changeFrequency.
- `HomeInfo` under the planner: short explainer + 5-question FAQ
  (`<details>`), mirrored as WebApplication + FAQPage JSON-LD
  (`components/JsonLd.tsx`, `<` escaped). Home visible words 102 → 385.
- Next: Epic K in BACKLOG (indexing, searched phrases, 2027 page, state/city pages).
- Backlog refresh: new "Now" priority list at the top; Epic K (Growth &
  SEO, K1–K6) after a search for "dias extras de férias" showed a
  competitor first and Feriadex absent; new D21 (AP/TO), D22 (rules with no
  fixed date), C10 (servidor abono / PEC), I7 (owner GitHub settings); D19
  status (SP next). I5 SEO work still uncommitted at this point.


## Session — 2026-12-26 — Pix donation

- Owner created a random Pix key just for the site (no CPF/e-mail/phone
  published). `lib/donate.ts` holds the key; `public/images/pix-qr.svg` is a
  static BR Code (merchant FERIADEX, city BRASIL, CRC16 checked, decoded back
  with zxing) generated once with python `qrcode` — regenerate if the key
  changes.
- `DonateDialog` (native `<dialog>`: Esc, backdrop click, focus on "Copiar
  chave Pix"), opened by `DonateButton` from the footer ("☕ Apoie o
  Feriadex") and from the result card when extras > 0. QR on a white frame
  for dark theme. README "Apoie o projeto".
- No page of its own (owner preference). Note: a Pix payer always sees the
  receiver's full name; only an intermediary (LivePix, Apoia.se) or a
  company account hides it.
- Docs: privacy policy + terms "Doações" sections (date 26/12/2026);
  MONETIZATION now covers the live Pix setup and the **ads decision** (wait
  until the site ranks: no traffic, AdSense script hurts Core Web Vitals,
  approval needs content, rails only fit ≥1280 px); BACKLOG J5 done, J3
  deferred with the side-rail plan, new E8 (trim "Como funciona" to steps +
  FAQ link); G-L2 partly decided; ARCHITECTURE tree refreshed.
- E8: "Como funciona" trimmed to tagline + 4 steps + link to `/#faq`
  (`how.regimes` / `how.privacy` removed); the FAQ owns the rules: q3 adds
  the 10-day abono, q4 the servant categories and Dia do Servidor, q5 local
  storage; new q6 "dias extras de férias" and q7 "melhor dia para tirar
  férias" (searched phrases, K2) — 7 questions in the FAQPage JSON-LD.
  `components/HashScroll.tsx` keeps `#faq` in view while the planner
  renders (the browser's initial jump landed too high). Checked in headless
  Chrome from /termos and from the home.
