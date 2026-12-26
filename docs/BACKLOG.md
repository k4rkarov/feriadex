# BACKLOG

> Prioritized epics and stories. Priority tags: **P0** (blocks MVP), **P1**
> (MVP), **P2** (post-MVP differentiator), **P3** (later / international).
> Status: `todo` / `wip` / `done` / `dropped`. **(owner)** = needs the repo
> owner (accounts, DNS, outreach); everything else can be done in code.

## Now — open work in priority order (updated 2026-12-26)

Shipped this cycle (see the epics): regime selector PJ | CLT | Servidor
with vínculo and per-category rules (F4, F5), servants-only holidays (D15
follow-up), weekday-rule holidays (D20), privacy policy + terms + LGPD
consent infra (J1), SEO quick pass (I5), Pix donation (J5), "Como funciona"
vs FAQ cleanup (E8). Open, most
valuable first:

1. **K1 (owner)** Google Search Console + Bing Webmaster: verify the domain,
   submit the sitemap, request indexing. Nothing ranks before this.
2. **K2** Copy for the phrases people search ("dias extras de férias",
   "melhor dia para tirar férias", "emendar feriados 2027").
3. **K3** "Melhores datas para tirar férias em 2027" page (Brazil + per
   state) — peak searches are Dec/Jan.
4. **K5 (owner)** Distribution and links (LinkedIn, Reddit, TabNews, HR
   groups, press).
5. **D19** SP municipal research (TJSP per-comarca list first), then other
   states.
6. **K4** Programmatic pages per state, then per city.
7. **E7** Polynomial `bestAssignment` (unblocks PJ with 6+ blocks).
8. **D21** Verify AP / TO servants-only days; **C10** servidor abono and
   PEC 38/2025 follow-up.
9. **I7 (owner)** GitHub settings: Enforce HTTPS, `www` CNAME, Actions may
   open PRs (monthly holiday refresh).
10. F3, E5, then Epics G / H when wanted.

**Ads (J2–J4) wait** until the site shows up on Google: see
`docs/MONETIZATION.md` § "Ads decision (2026-12-26)" for the reasoning and
the trigger to revisit.

## Epic A — Foundation (P0)
- [x] `done` A1. Scaffold pnpm+Turborepo monorepo; `apps/web` + `packages/*`.
- [x] `done` A2. Shared config package: tsconfig + tailwind preset + **flat ESLint config** (`@feriadex/config/eslint`, incl. a `no-inline-CSS` guard + react-hooks). Prettier deferred (ESLint + editor cover formatting).
- [x] `done` A3. CI: typecheck + lint + test on PR/push (`.github/workflows/ci.yml`).
- [x] `done` A4. Date utility module (`core/calendar/date.ts`) — single TZ-safe, day-granular seam (native UTC; date-fns swap later).

## Epic B — Core engine (P0) — *the value*
- [x] `done` B1. `calendar/`: `isWorkingDay`, `isHoliday`, `isRestDay`, working-week mask.
- [x] `done` B2. `bridge/`: `evaluateWindow` + `optimizeSingleBlock` (ranking by efficiency).
- [x] `done` B3. Movable-feast computation (`core/calendar/easter.ts`; Carnaval/Corpus/Good Friday derive via offsets in `@feriadex/holidays`).
- [x] `done` B4. Scenario unit tests (weekend bridge, mid-week/holiday-in-block, year boundary, split). 23 tests green.
- [x] `done` B5. Efficiency metric defined & documented (`totalRestDays / workingDaysSpent`, in `types.ts`).

## Epic C — Configurable splitting (P2) — *the differentiator*
- [x] `done` C1. `SplitScheme` model (multiset, order-independent).
- [x] `done` C2. `SplitConstraints` + `validateScheme` (main ≥14, others ≥5, ≤3 periods, sum check).
- [x] `done` C3. BR/CLT policy pack + common RH presets (30d and 20d schemes); presets validated in tests.
- [x] `done` C4. Sell-back (abono pecuniário): `maxSellBackDays` + entitlement/sell-back inputs (capped), scheduled days derived.
- [x] `done` C5. Split solver: `solveSplit` now does a true combinatorial search (`bestAssignment`, shared with the calendar's per-period placement) instead of greedy largest-block-first — a capped candidate pool per block with an uncapped fallback keeps it fast without ever missing a feasible placement. `buildSchemes` (CLT tab ranking) uses the same accurate total instead of an independent-per-block estimate. Deadline handling was already structurally enforced ([from,to] bounds every candidate); confirmed unchanged.
- [x] `done` C6. Custom scheme editor with live CLT validation; user overrides preset (`apps/web/features/optimizer/SplitEditor.tsx`).
- [x] `done` C7. CLT Art. 134 §3 start rule — no start within 2 days before holiday/DSR (`isAllowedStart` + `cltStartAllowed`, wired as `allowStart`). See docs/COMPLIANCE.md.
- [x] `done` C8. Deadline (período concessivo): `to` labeled as the return-limit + hint; blocks bound within `[from, to]`; "não cabe no prazo" error when a block can't fit.
- [x] `done` C9. Work-regime selector — `CLT` (law-bound) vs `PJ` (free) policies; drives validation + §3 gate. UI dropdown + hint. (Superseded by F4/F5: PJ | CLT | Servidor.)
- [ ] `todo` C10. Servidor legal follow-ups: confirm whether Lei 8.112 art. 78 §1 (sell 1/3) is revoked — the app models no abono (KNOWLEDGE_GAPS G-P4); if PEC 38/2025 passes, revisit the 45 / 60-day options (G-P5).

## Epic D — Holiday data (P1) — computed, no backend
- [x] `done` D1. `HolidayProvider` interface in `packages/holidays`.
- [x] `done` D2. BR national + movable holidays **computed at runtime** (`brNationalHolidays`/`brProvider`) — no build step, no network, no CORS. Supersedes the JSON-dataset idea.
- [x] `done` D3. State (regional) holidays for BR — baked from an open MIT dataset (see DATA_LICENSE.md) (MIT) via `scripts/import-estadual.ts` → `brStateHolidays`/`brProviderFor`. Coverage through 2026 (G-H5).
- [x] `done` D4. Municipal holidays baked from the open dataset per UF + lazy `brMunicipalHolidays(uf, ibge, from, to)` loader (dynamic import, code-split). (Redesign R1.2)
- [x] `done` D6. City list per UF from IBGE + lazy `brCities(uf)` loader. (Redesign R1.1)
- [x] `done` D7. `countHolidays` + `holidayLists` (4 levels incl. facultativo) with precedence/dedupe for the live counter.
- [x] `done` D5. Movable feasts via Computus (see B3).
- [ ] `todo` D8. Enrich capital municipal names where the open dataset is generic
      (~79% of entries). Now a direct edit to `src/br/data/{UF}.json`
      (one flat file per UF, `{month, day, name, description?}`, no year noise) — no code change.
      Superseded by the plan below (D10–D18).

### Holiday data quality plan (agreed 2026-12-14, easiest → costliest)
- [x] `done` D10. Legal basis always in `description`, never in the name (guard test).
- [x] `done` D11. "Reportar" link under the municipal list → prefilled GitHub issue.
- [x] `done` D12. Confidence badge on municipal holidays: lei citada / base colaborativa / não confirmado (`holidayConfidence`).
- [x] `done` D13. "Meus feriados" tab: user-created holidays (date + name, optional yearly), saved in the browser (localStorage), count as rest, deletable, shared via `meus` param and kept in recents.
- [x] `done` D14. Evaluate other sources (2026-12-14): "feriados-dev-oss" does not exist (no such project). joaopbini (MIT) documents only "diversas fontes da web" and points to the paid Feriados API as its most complete source — provenance unclear, no law field. joaosalless/holidays-br: deprecated, municipal only for SP. **feriadosdobrasil.github.io**: ~103 municipalities researched by hand from municipal laws (open source; license to confirm) — best seed for D19's pilot. Keep joaopbini as the base, enrich with sourced curation.
- [x] `done` D15. Audit all 27 state holiday sets (2026-12-14): 5 added, 8 citations fixed, Easter-relative + "following Sunday" + servants-only rules; sources/open points in KNOWLEDGE_GAPS G-H5.
- [x] `done` D16. Movable municipal holidays as `{easter}` rows (importer keeps them, validated per feast; 446 rows); SP Corpus Christi/Sexta-feira Santa and Recife Sexta-feira Santa curated with their laws.
- [x] `done` D17. Importer uses a rolling year window (Y−2…Y+1, missing years skipped); `.github/workflows/holidays-refresh.yml` runs monthly and opens a PR when data changes (needs "Allow GitHub Actions to create PRs"). Hand edits moved into `CURATED`.
- [x] `dropped` D18. Cross-check against BCB bank holidays — not viable (checked 2026-12-14): BCB open data (Olinda) has no Brazilian municipal holiday resource (its SML service only lists Argentina/Uruguay/Paraguay holidays). FEBRABAN keeps a per-city bank-holiday lookup but offers no open download/API; scraping it is out (terms, rule 4 spirit). Cross-checking moves into D19's per-city research.
- [ ] `wip`  D19. Research the ~6,700 generic "Feriado Municipal" entries (name + law + source URL + verified date), in batches by population (pilot: 27 capitals → >500k → >100k → rest); only sourced facts enter; each batch is a PR for spot-check. Owner reprioritized (2026-12-14): by state, RJ → PE → SP. **RJ done** (90 cities; 80 curated in `scripts/curated/RJ.json`: generic 157 → 26, with law 1 → 108; removals only with positive evidence). Unsupported rule found: "last Friday of September" (Porciúncula, Dia do Evangélico, Lei 2.818/2026) — left out. **PE done** (2026-12-14): base = TJPE official list per comarca (151 cities, updated 14/01/2026), generic 276 → 16, 45 → 26 cities without any holiday; laws found for 26 entries only (municipal law sites/AMUPE gazette block automated access; the session's web-search budget ran out). 34 cities outside the TJPE list stayed as they were.
      Status 2026-12-21: RJ (88 cities curated) and PE (151, TJPE list) done;
      **SP next** — start from a TJSP per-comarca holiday list, like TJPE's.
- [x] `done` D20 (2026-12-21). Weekday rules `{month, nth, weekday, offset?}` (core `nthWeekdayOfMonth`, holidays `rowDate`, importer + validator): added Gameleira, Macaparana, Palmares, Primavera, Joaquim Nabuco, Escada, São Vicente Férrer (PE) and Porciúncula (RJ); Tuparetama Sagrado Coração (Easter + 68) and Vertentes Quinta-feira Santa / Corpus Christi via Easter offsets. Still not expressible: "1ª segunda após o Dia do Padroeiro" (Camocim de São Félix), festas with no fixed rule (Feira Nova, Passira, Sairé); Garanhuns "2ª quinta-feira de maio – Corpus Christie" contradicts itself (already has Corpus Christi). Original note: nth weekday of a month ("2ª segunda-feira de janeiro", "3ª segunda de novembro"), "last Friday of September", "Sunday before 24/06", "day after a saint's festa" (PE: Gameleira, Macaparana, Escada, Palmares, Joaquim Nabuco, Paudalho/Limoeiro 26/01…; RJ: Porciúncula; Nova Friburgo São João). Add a rule type to the municipal/state schema.
- [ ] `todo` D21. Servants-only state days not verifiable online: AP (Lei 66/1993) and TO (Lei 1.818/2007) statute texts (KNOWLEDGE_GAPS G-H5).
- [ ] `todo` D22. Remaining rules with no fixed date: "1ª segunda após o Dia do Padroeiro" (Camocim de São Félix — padroeiro date unknown), festas with no rule (Feira Nova, Passira, Sairé). Needs the municipal law or a decree per year.
- [x] `done` D9. Merge `cities/{UF}.json` into `municipal/{UF}.json` (one file,
      one loader); dedupe holiday rows across years (`{date}` → `{month, day}`,
      -63% rows); drop movable-feast entries incorrectly stored as fixed dates;
      deliver as a content-hashed static asset (fetch + manifest, cached
      forever) instead of a webpack-bundled JS chunk.

## Epic R — Redesign v1 (P0 now) — see docs/REDESIGN.md
- [x] `done` R2.1 `describeWindow` core helper (per-day vacation/extra/extra-holiday).
- [x] `done` R3.1 Theme toggle (system default, light/dark, persisted).
- [x] `done` R3.2 Wider layout + larger type; less side padding.
- [x] `done` R3.3 Header info button → CLT tooltip + link to the law (new tab); remove on-screen hint.
- [x] `done` R3.4 Footer: privacy-policy link + copyright (+ privacy page stub).
- [x] `done` R4.1 City dropdown filtered by state (data ready: `brCities`).
- [x] `done` R4.2 Live holiday counter Nac/Est/Mun (data ready: `countHolidays`).
- [x] `done` R4.3 Remove include-optional toggle (always on).
- [x] `done` R4.4 Remove "Dias de férias"; entitlement is the only days field (default 30).
- [x] `done` R5.1 Scheme tabs (RH presets) + custom inputs; **auto re-calc** on change; live CLT validation.
- [x] `done` R5.2 Action is "Calcular" (auto — no button); single-block path removed.
- [x] `done` R5.3 `CalendarView` month-grid (azul/roxo/vermelho legend, Início/Retorno/Extras/Total per block).
- [x] `done` R5.4 Removed the top-5 single-window list (`PlanView`).

## Epic E — Web app / MVP UI (P1) — v1 done (bar E4/E5)
- [x] `done` E1. Input form: regime selector (PJ | CLT | Servidor + vínculo), searchable state + city, working-week, custom period, banco de horas, available-days.
- [x] `done` E2. Split picker: preset dropdown **+ custom editor with live CLT validation** (`SplitEditor`) → `solveSplit`. (fulfils C6)
- [x] `done` E3. Result view: **visual calendar** (`CalendarView`) per block with color legend + Início/Retorno/Extras/Total.
- [x] `done` E4. Shareable study via URL-encoded state (readable params, hydration-safe restore; `ini` keeps the chosen month per period; all params validated/bounded) + localStorage recents (up to 8, saved on share, click-to-reapply, removable, labelled "Cidade/UF").
- [ ] `wip`  E5. Design system: Tailwind preset + CSS Modules + tokens/dark mode **done**; shadcn/ui components **todo**.
- [x] `done` E6. Static export (`output: 'export'`) building to `out/` (107 KB first load, prerendered). No `/api` (deferred). CDN deploy config **todo**.

- [x] `done` E8. **Banco de horas placement**: "Junto às férias" (attach, fallback separate) / "Separado" + rule any date / specific month with "Ativar no período" radio; shared via `bm`/`bq`/`bp`.

- [ ] `todo` E7. **Make `core` `bestAssignment` polynomial** (`bridge/overlap.ts`): equal-size periods defeat the branch-and-bound pruning (5 blocks ≈ 1s, 6 ≈ 11s, 7+ freezes). Symmetry-break equal-length periods or DP over the timeline; then raise `MAX_BLOCKS` in `apps/web/lib/limits.ts`.
- [x] `done` E8 (2026-12-26). "Como funciona" popover overlapped the home FAQ (steps ≈ faq.q1, regime rules ≈ q3/q4, privacy ≈ q5). Keep the popover as quick help (4 steps + "Dúvidas? Veja as perguntas frequentes ↓" linking to the FAQ anchor) and let the FAQ own the rules and the privacy note. Keep the FAQ (SEO + FAQPage JSON-LD). Done: popover = tagline + steps + "Regras de cada regime e outras dúvidas: perguntas frequentes ↓" (`/#faq`, works from the legal pages; `HashScroll` re-aligns while the planner fills in); FAQ q3/q4/q5 absorbed the rules and privacy details; new q6 "O que são os dias extras de férias?" and q7 "Qual o melhor dia para tirar férias?" (K2 phrases).

## Epic F — Differentiator features (P2)
- [x] `done` F1. Annual calendar efficiency heatmap, per period ("Ver mapa de
      calor" toggle in `CalendarView`) — every candidate start date for that
      block length, colored by total rest (validated sequential green ramp,
      dataviz skill). Read-only with a tap/click tooltip (date + rest days),
      not click-to-select — kept the month-tab picker as the one selection
      mechanism (scoped down from "interactive" by owner decision, to avoid
      a bigger refactor of `CalendarView`'s selection state for a first pass).
- [x] `done` F2. Export to Google Calendar (prefilled event-creation link, no
      API/auth) + downloadable .ics (works with Apple Calendar/Outlook too;
      bundles all periods in one file when there's more than one). Exports
      the full rest span (booked days + the free days it bridges), not just
      the booked block. Shareable-image export deferred (separate scope, not
      requested this round).
- [ ] `todo` F3. Compare scenarios side by side (10 vs 15 days, split vs not).
- [x] `done` F5. Servidor: bond estatutário | celetista; per-category entitlements (30 / 45 docentes / 60 magistratura-MP / 20+20 raios X per semester / 25 dias úteis MG) with ranked suggestions + "Montar o meu"; core `unit: "working"` and `splitRange`.
- [x] `done` F4. Regime selector PJ | CLT | Servidor (Lei 8.112/1990 pack `SERVIDOR`); servants-only days off (`Holiday.audience`) shown only for Servidor; header law link per regime.

## Epic G — Internationalization (P3)
- [ ] `wip`  G1. `packages/i18n`: minimal `t()` + pt-BR catalog **done**; next-intl locale routing (`/[locale]`), ICU, week-start per country **todo**.
- [ ] `todo` G2. Second country holiday adapter (e.g. Nager.Date) proving the abstraction.
- [ ] `todo` G3. Second labor-policy pack proving the policy abstraction.
- [ ] `todo` G4. Supported-countries registry wiring provider + policy + locale.

## Epic I — Deploy (P1) — live at https://feriadex.com
- [x] `done` I1. GitHub Actions build → Pages (`.nojekyll`).
- [x] `done` I2. Custom domain feriadex.com (2026-12-15): `apps/web/public/CNAME`, no base path in the deploy, `SITE_URL` default `https://feriadex.com`. The old k4rkarov.github.io/feriadex URLs redirect to the domain (GitHub Pages).
- [x] `done` I3. `basePath`/`assetPrefix` from env for the project page; asset() helper for CSS/img/metadata.
- [x] `done` I4. Meta/OG + Twitter tags, favicon, sitemap.xml, robots.txt.
- [x] `done` I5 (2026-12-21). SEO pass: per-page canonical + OG/Twitter (`lib/seo.ts` `pageMetadata`), keyword title/description (`meta.*`), 1200×630 `og.png` + `summary_large_image`, square icons (192/512/apple, favicon.ico), `manifest.webmanifest`, theme-color, sitemap `lastmod`, crawlable home copy + FAQ (`HomeInfo`) with WebApplication + FAQPage JSON-LD, header logo as WebP (`<picture>`, ~26 KB), unused 1.9 MB `background.png` removed.
- [ ] `todo` I7 **(owner)**. GitHub repo settings: Pages custom domain with "Enforce HTTPS"; optional `www` CNAME → k4rkarov.github.io; "Allow GitHub Actions to create and approve pull requests" (needed by the monthly holiday refresh, D17).

## Epic K — Growth & SEO (P1) — getting found
Context (2026-12-21): searching "dias extras de férias" shows a competitor
first and Feriadex not at all — the new domain is likely not indexed yet,
the I5 changes are not deployed, and the site never uses the searched
phrases.
- [ ] `todo` K1 **(owner)**. Google Search Console (DNS verification of feriadex.com) + Bing Webmaster Tools; submit `https://feriadex.com/sitemap.xml`; "Inspecionar URL → Solicitar indexação" for the home. Check with `site:feriadex.com`.
- [ ] `todo` K2. Target the searched phrases in title / description / home copy / FAQ: "dias extras de férias", "melhor dia para tirar férias", "emendar feriados 2027"; result headline "+N dias extras de folga". Candidate title: "Feriadex – O melhor dia para tirar férias e ganhar dias extras".
- [ ] `todo` K3. Static page "Melhores datas para tirar férias em {ano}" (national + one section or page per state): the best bridges of the year computed at build from the holiday data, each with a link into the planner prefilled. Time-sensitive (Dec/Jan searches).
- [ ] `todo` K4. Programmatic SEO (was I6): static pages per state ("Feriados {ano} em {UF}", 27) and later per city (5,570), listing holidays with their laws + best bridges, linking into the planner prefilled; add to the sitemap.
- [ ] `todo` K5 **(owner)**. Distribution and backlinks: LinkedIn, Reddit (r/brasil, r/investimentos), TabNews, HR communities; pitch the journalists who write the yearly "como emendar feriados" pieces (G1, InfoMoney…); link from the GitHub README.
- [ ] `todo` K6. Measure: Search Console queries/positions; GA4 once J2 ships (consent-gated).

## Epic J — Monetization (P3, deferred) — see docs/MONETIZATION.md
- [x] `done` J1 (2026-12-21). `/politica-privacidade` and `/termos` (content in `packages/i18n/src/legal/pt-BR.ts`, rendered by `features/legal/LegalPage`); LGPD consent: `lib/consent.ts` (categories exist only when `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_ADSENSE_CLIENT` is set at build), `ConsentBanner` (accept = reject in prominence, "Personalizar"), footer "Preferências de privacidade", `ConsentGate` for scripts. No banner today (nothing optional loads).
- [ ] `todo` J2. GA4 analytics: set `NEXT_PUBLIC_GA_ID`, load the gtag script inside `<ConsentGate category="analytics">`; update the privacy policy ("Cookies, estatísticas e anúncios") and bump `CONSENT_VERSION` if purposes change.
- [ ] `todo` J3 (deferred until after K1–K3, see MONETIZATION "Ads decision"). Modular `Ads` component inside `<ConsentGate category="ads">` (`NEXT_PUBLIC_ADSENSE_CLIENT`); AdSense on the custom domain; same policy update. Owner wants the empty left/right rails on desktop: two fixed 160×600 slots, only at ≥1280 px, size reserved (no CLS).
- [ ] `todo` J4. Non-intrusive placements; monitor RPM + Core Web Vitals.
- [x] `done` J5 (2026-12-26). Pix donation: "☕ Apoie o Feriadex" (footer) and "Curtiu? Me paga um café ☕" (result card, when extras > 0) open `DonateDialog` with a static BR Code QR (`public/images/pix-qr.svg`) + "Copiar chave Pix"; random key in `apps/web/lib/donate.ts` (regenerate the QR if it changes). No page of its own (owner choice), no third-party script. Privacy policy + terms got a "Doações" section; README "Apoie o projeto".

## Epic H — Persistence & scale (P3)
- [ ] `todo` H1. Postgres for durable studies + custom/company policy presets.
- [ ] `todo` H2. Rate limiting + observability at API layer.
- [ ] `todo` H3. Move split solver to Web Worker if UI blocks on large spaces.
