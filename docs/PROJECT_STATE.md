# PROJECT_STATE

> Living snapshot of where Feriadex is. Update every working session.
> Last updated: 2026-12-21.

## Phase
**v1 live on GitHub Pages; UI refresh + hardening merged (2026-12-10).** Engine +
data + compliance + full front-end. 145 tests green; typecheck + lint clean;
`next build` static export clean.

Working app (`apps/web`):
- **Regime selector** (`Segmented`: PJ | CLT | Servidor → `PJ` / `CLT` /
  `SERVIDOR` policy via `lib/regime.ts`; header law link follows it through
  `lib/regimeStore.ts`; share param `reg`, old `clt=0/1` still read). Servidor
  has a bond selector (Estatutário | Celetista = `fpc`, CLT rules, servants-only
  days unchecked via `optIn`) and a per-category "Dias disponíveis" menu
  (`ENTITLEMENTS_OF`, see COMPLIANCE): ranked suggestions + "Montar o meu";
  raios X one block per semester; MG in working days. Searchable accent-insensitive **state
  + city** dropdowns (`SearchSelect`), working-week picker, custom period
  (`DateField`, always `DD/MM/AAAA`; native OS picker on touch).
- **Look**: hero headline, Outfit font (`next/font`, self-hosted), blue accent +
  warm `--warm` orange, background = mesh-gradient glows + faint tiled vacation
  doodles; header "Como funciona" popover (summary, 4 steps, link to the home FAQ `#faq`; the FAQ owns the regime rules and privacy, 7 questions + FAQPage JSON-LD) + law link that follows the regime + theme toggle.
- **Donation (Pix)**: "☕ Apoie o Feriadex" in the footer and "Curtiu? Me paga
  um café" under the result headline open `DonateDialog` (native `<dialog>`,
  `lib/donateStore.ts`): static QR (`public/images/pix-qr.svg`, BR Code for
  the random key in `lib/donate.ts`, merchant FERIADEX) + "Copiar chave Pix".
  No third-party script, so no consent needed.
- **Holiday counter**, 4 levels — national / regional / municipal /
  **facultativo** — clickable to list dates; per-day checkboxes (+ "Todos" per
  category) to exclude days you'll work. The legal basis (law/decree) is
  always the holiday's `description`, never its name (guard test in
  `br-local.test.ts`); facultativos carry a short note instead. Municipal
  entries show a confidence badge (`holidayConfidence`) and a "Reportar"
  link (prefilled GitHub issue). 5th tab **"Meus feriados"**
  (`CustomHolidays`, `lib/customHolidays.ts`): user-created holidays, optional
  yearly, saved in localStorage, deletable, count as rest; shared via `meus`.
  Data-quality roadmap: BACKLOG D14–D19. State table (re-audited
  2026-12-14) supports fixed, Easter-relative and "following Sunday" rules;
  servants-only days off (`audience: "servants"`: GO statute, PR 19/12,
  national Dia do Servidor 28/10) appear only for the Servidor regime, as
  facultativos.
- **Split**: CLT → all law-valid partitions ranked as tabs (`SchemeTabs`);
  free → block-stepper builder; **banco de horas** (`BancoEditor`): mode
  "Junto às férias" (attach when it fits, else separate) / "Separado"; rule
  any date / specific month, with a "Ativar no período" radio for the month
  case. Core: `calendar/date-rule.ts` (also supports range/dates, unused by
  the UI), `bridge/banco.ts` (attach / own block, working days only),
  `split/extra-plan.ts` (rank placements; `solveSplit` `extra` option).
- **Legal**: `/politica-privacidade`, `/termos` (pt-BR, `packages/i18n`
  legal content); LGPD consent infra (`lib/consent.ts`, `ConsentBanner`,
  `ConsentGate`, footer preferences) that switches on only when an
  analytics/ads id is configured at build.
- **Result**: period tabs → best-window-per-month sub-tabs (grouped by year) →
  colored month calendar (`CalendarView`), headed by `ResultHighlight`
  ("+N dias de folga de graça", vacation vs rest days). Share link, Google
  Calendar and .ics export buttons.
- **Share/recents**: URL params (`uf, city, clt, dias, div, banco, bm, bq, bp,
  de, ate, sem, exc, ini, meus`) — `ini` keeps the month chosen per period; `bm=s` =
  separate banco (absent = attach), `bq=m_<1-12>` = month rule, `bp` =
  placement (period 1-based, `0` = separate); every param is
  validated (`lib/share.ts`), recents (localStorage, up to 8) show "Cidade/UF".
- **Input bounds** (`lib/limits.ts`): ≤60 available/banco days, ≤5 free blocks,
  window ≤2 years and forward — guards against tab freezes from crafted links.
- Theme toggle (system default, slider), header law link (Lei 13.467/2017),
  footer + privacy page.

Run tests: `corepack pnpm test`; app: `corepack pnpm --filter web dev`
(pnpm not global — use corepack). Session-by-session history lives in
`SESSION_SUMMARY.md`.

## Repository contents
- `README.md` — one-line product description.
- `CLAUDE.md` — repo working rules for contributors/AI.
  split gap §4).
- `docs/ARCHITECTURE.md`, `docs/api/openapi.yaml`, `docs/AI_CONTEXT.md`,
  `docs/BACKLOG.md`, `docs/KNOWLEDGE_GAPS.md`, `docs/SESSION_SUMMARY.md`,
  this file.

## Decisions made
1. Product = multi-country vacation optimizer; MVP = Brazil Brazilian vacation optimizer.
2. Stack: TS monorepo (pnpm+Turborepo), Next.js App Router, Tailwind+shadcn,
   date-fns (Temporal later), Zod, next-intl.
3. Architecture: pure `packages/core`; pluggable `holidays` adapters + `policies`
   packs + `i18n` — country logic is data, not code (ARCHITECTURE §4/§6).
4. Holiday data from government/public APIs (BrasilAPI for BR). No runtime
   dependency on any third-party API.
5. Persistence: MVP uses URL-encoded state + localStorage; Postgres later.
6. Own REST API `/api/v1` designed in openapi.yaml.
7. Differentiator: configurable split schemes with CLT + employer (RH) rules,
   user-editable (BACKLOG Epic C).
8. MVP is **Portuguese-first (pt-BR), Brazil only**. English/other countries
   deferred; architecture keeps expansion additive. Code in English, UI in
   pt-BR via i18n.
9. **Front-end only MVP** — no backend, no runtime API. Next.js **static
   export** (SSG) deployed to a CDN.
10. Styling = **Tailwind utilities + colocated CSS Modules**; no inline CSS.
11. Holidays = **build-time static dataset** (national + state); municipal via
    user-added custom holidays. No runtime fetch / no CORS.
12. Structure = **keep the monorepo** (`packages/*` + `apps/web`).

## Decisions pending
- Source for the build-time **state** holiday dataset (G-H2 — strategy set,
  source TBD).
- Preset ownership model → whether a DB/accounts are needed later (G-P1;
  not blocking front-end MVP).
- Deadline/concessive-period input contract (G-P2).
- Whether Region→City model generalizes internationally (G-I1; future).

**Recently done:** share-via-URL (readable params) + hydration-safe restore (E4);
period-overlap correctness — core `bestAssignment` + conflict-free UI selection,
honest `Máx. possível` (G-A3); ESLint flat config with no-inline-CSS guard (A2) +
CI workflow typecheck/lint/test (A3); municipal data overhaul (D9) — merged
`cities/{UF}.json` into `municipal/{UF}.json` (one file per UF, one loader),
deduped holiday rows across years (-63%), dropped movable-feast entries
mis-stored as fixed dates, delivery moved from webpack-bundled JS chunks to
content-hashed static assets (fetch + manifest, cached forever); country-scoped
data path (`packages/holidays/src/br/data/` — was a shared top-level
`src/data/`, ready for a future 2nd-country adapter); legal-basis audit of
every national + state holiday (each now cites its establishing law/
constitutional provision — see G-H3/G-H5) which caught 4 stale/invalid state
entries (PE's rule, PB's abolished Jul 26, PI's never-real Jenipapo, RO's
unconstitutional Evangélico) and fixed them; globally-optimal split solver
(C5) — `solveSplit` replaced greedy with a true combinatorial search shared
with the calendar's overlap-free placement, and the CLT scheme-tab ranking
now uses the same accurate total instead of an independent-per-block
estimate; localStorage recents (E4) — up to 8 saved studies, click to
reapply, removable.

**Recently done (cont.):** F1 heatmap (read-only, per period, validated green
ramp) + F2 export (Google Calendar link + .ics, full rest span, all periods
bundled in one file) — see BACKLOG.md and SESSION_SUMMARY for detail.

## Next steps (in order)
See the "Now" list at the top of `docs/BACKLOG.md` (kept there, single
source). Headline: get indexed (K1, owner) → searched phrases (K2) →
"Melhores datas para tirar férias em 2027" page (K3) → distribution (K5,
owner) → SP municipal research (D19) → state/city pages (K4) → E7.

(Done: engine + data + compliance + full redesign UI + **deploy (GitHub Pages)**
+ **SEO/OG/sitemap/robots**. See SESSION_SUMMARY.)

## Known reference facts (from reverse-engineering, for reuse)
- the reference app API shape (studied, not consumed): `service.php?type=state|city`,
  `holidayservicev2.php?datestart=DD/MM/YYYY&dateend=..&uf=..&city=..` →
  `{date, description, origin: national|uf|city, days}`, `study.php` CRUD.
- Config model: working-week mask (Sun..Sat), vacationDays (default 10),
  compensationDays, vacationSplit, period (12-months-from-today | custom range).
