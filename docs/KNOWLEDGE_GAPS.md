# KNOWLEDGE_GAPS

> Open questions and unknowns that need research or a decision before the
> related work is safe to build. Close a gap by resolving it and moving the
> outcome into the doc that owns it (ARCHITECTURE / BACKLOG / PROJECT_STATE).

## Holiday data
- **G-H1 — RESOLVED (2026-07-09).** MVP scope = **national + state** shipped as
  a build-time static dataset; **municipal via user-added custom holidays**. No
  runtime fetch (no CORS, offline-capable). ADR #8/#11.
- **G-H2 — RESOLVED (2026-07-09, delivery updated 2026-07-13).** State (estadual)
  source = the open MIT dataset (see DATA_LICENSE.md), baked at build time via
  `scripts/import-estadual.ts` into `src/data/estadual.json` (no runtime
  dependency, no key, no cost). Municipal: one JSON per UF
  (`src/br/data/{UF}.json`, all cities + name, holidays stored
  year-free as `{month, day, name, description?}` and deduped), regenerated via
  `scripts/import-cities-municipal.ts`. Delivered to the browser as a
  content-hashed static asset (fetched per UF, cached forever via a manifest)
  rather than bundled into a JS chunk — decouples data size from the JS
  bundle as municipal coverage grows. Attribution in
  `packages/holidays/DATA_LICENSE.md`.
- **G-H5 — RESOLVED (2026-07-09; legal-basis audit 2026-07-13).** State
  holidays are **computed** from a curated rule table (`src/br/estadual.ts`),
  valid for any year → no dataset year cap. The open dataset is dropped for
  estadual. Every entry now cites its establishing law/constitutional
  provision (researched via each state's official gazette/legislative portal
  where reachable, else consistent secondary sources — confidence noted per
  entry in the research, not in code). The audit found the table had drifted
  from current law in 4 places, now fixed (see below). **Servants-only audit
  (2026-12-21, every state statute read):** only GO (Lei 20.756/2020 art.
  269), SE (Lei 2.148/1977 art. 249: 24/10 + 28/10), RO (LC 68/1992 art.
  279), DF (LC 840/2011 art. 278, via the yearly decree) and PR (Lei
  18.384/2014) set a servants-only day by permanent law; the rest only
  "commemorate" 28/10 and grant it by yearly decree, often moved (2026 → 30/10
  in most states). AL São João/São Pedro kept general (TRT-19 liminares say
  public-service only, but STF ADI 7898/ADI 4092 favor cultural state
  holidays). **Open:** AP (Lei 66/1993) and TO (Lei 1.818/2007) statute texts
  not readable online — unverified.
  - **PE** was modeled as "first Sunday of March" (Lei nº 13.386/2007,
    revoked). Current law (Lei nº 16.059/2017) fixes Data Magna de Pernambuco
    on a plain **March 6** — changed to a fixed date, movable-rule mechanism
    removed (PE was its only user).
  - **PB** listed "Memória de João Pessoa" (Jul 26), abolished in 2015/2016 by
    Lei nº 10.601/2015 and replaced by "Fundação do Estado e N. Sra. das
    Neves" (Aug 5) — removed the stale entry.
  - **PI** listed "Batalha do Jenipapo" (Mar 13) as a holiday — it never was
    one (Lei federal 9.093/1995 caps each state at one civil holiday; Piauí's
    is Oct 19; Mar 13 was only added to the state flag) — removed.
  - **RO** listed "Dia do Evangélico" (Jun 18) — declared unconstitutional by
    the STF (ADI 3940, 30/03/2020) — removed.
  - **Second audit (2026-12-14, all 27 UFs)** — added: AC 20/01 Dia do
    Católico (Lei 3.137/2016, state decree 11.809/2025); AL 30/11 Dia do
    Evangélico (Lei 7.530/2013, Decreto 100.540/2024); ES N. Sra. da Penha,
    Easter + 8 (Lei 11.010/2019, Decreto 133-S/2025); RJ Carnaval Tuesday
    (Lei 5.243/2008); GO Carnaval, 24/10, 28/10 (Lei 20.756/2020 art. 269 —
    civil-servant statute, so all GO entries are servants-only → optional).
    Fixed citations: CE (Const. art. 18 p.ú., EC 73/2011), PE (Lei 16.059
    revoked by Lei 16.241/2017, art. 49), RS (Const. art. 6º; "Lei
    2.072/1953" unfounded), SC (Lei 18.531/2022, observed on the Sunday after
    11/08 per Decreto 16/2023), AC 23/01 (the "revogada" note was unfounded).
    Unconfirmed laws now say so: AL 16/09 (Lei 9.358/2024, press only), DF
    21/04 (GDF decree only), MS 11/10 (no state law found; decree only).
    Confirmed empty: MT. PR: Lei 18.384/2014 says 19/12 is not a civil
    holiday (TRT-9, 2015) but public offices close → listed as optional.
    Do NOT add: TO 18/03 (removed by Lei 2.013/2009), PI 13/03, CE 19/03
    (ponto facultativo), MG 16/07 (commemorative), SE 24/10.
    Found later (2026-12-14, via the RJ municipal research): **RJ Corpus
    Christi** is a state holiday (Lei 11.002/2025, upheld by the STF, ADI
    7898) and so is **MA Corpus Christi** (Lei 11.539/2021, TJMA confirmed
    2024) — both added.
    **Open**: AC Lei 2.126/2009 moves some state holidays to Friday (not
    modelled); exact SC rule when 11/08 is itself a Sunday (assumed same day);
    AL 24/06 & 29/06 binding only public servants per a TRT-19 ruling (2020,
    finality unknown); DF 30/11 disputed for labor purposes.
- **G-H6 — Municipal names/coverage.** Municipal still comes from the open dataset
  (owner's list had no municipal data). ~79% of entries are still the generic
  "Feriado Municipal"; coverage is partial (3,846/5,571 municipalities).
  Enrich via the importer's `CURATED` list (never by hand-editing the
  generated JSON — a re-run would drop it; the 2026-12-14 re-run moved the
  last hand edits, 4 RJ cities, into `CURATED`). Movable feasts a city lists
  are kept as Easter offsets (`{easter}`), e.g. SP Corpus Christi by Lei
  14.485/2007 (2026-12-14, D16; 446 rows, 3 source rows with a date that
  doesn't match the feast dropped). Research plan: BACKLOG D19.
- **G-H3 — Movable feasts — mostly resolved (2026-07-13).** Legal basis
  researched for all 9 fixed national holidays + Consciência Negra (each now
  cites its establishing law in `src/br/national.ts`, e.g. Lei nº 662/1949,
  Lei nº 10.607/2002, Lei nº 6.802/1980, Lei nº 14.759/2023). Sexta-feira
  Santa has **no federal law declaring it a national holiday** — it's a
  municipal "feriado religioso" under Lei nº 9.093/1995 art. 2º, adopted
  almost everywhere by local tradition; kept as `observance: "official"`
  (matches near-universal practice) with a description explaining the real
  mechanism instead of a fabricated law citation. Carnaval (seg/ter), Quarta
  de Cinzas, and Corpus Christi have **no permanent law at all** — for the
  federal civil service they're set by an annual Portaria (MGI) that changes
  number every year, so none is hardcoded (would go stale). Remaining
  classification question (this gap's original scope) unchanged: which of
  these should count as holidays vs. optional points is still a product call,
  not just a legal one.
- **G-H4 — Data freshness.** How often do holiday laws change mid-year? Sets
  cache TTL + revalidation policy. Note from the 2026-07-13 research pass:
  state holiday laws *do* change — found 4 outdated/invalid entries in the
  state table that had drifted from current law (see G-H5 below) — so this
  isn't purely theoretical; the state table needs a periodic re-check, not
  just an initial one.

## Labor policy
- **G-P1 — Preset ownership.** Are employer split presets (the RH schemes)
  curated by us, uploaded by companies, or user-defined only? Affects whether
  we need a DB + company accounts early (Epic H) or ship custom-only in MVP.
- **G-P2 — Deadline computation.** How is the "concessive period" (must finish
  before expiry) derived — from an acquisition date the user inputs, or from
  the search window? Needs a clear input contract in `OptimizeInput`.
- **G-P3 — Sell-back rules.** Confirm CLT abono pecuniário limit (≤1/3) and how
  it interacts with min-block sizes across schemes.

- **G-P4 — Servidor abono (Lei 8.112 art. 78 §1).** Planalto's consolidated
  text, read as plain text, shows §1 (convert 1/3 into abono) without a
  "Revogado" note, but struck-through text is lost in that reading (the same
  pass wrongly reported art. 79 as revoked). Federal practice is no sale;
  the app models Servidor without abono. Confirm against the original
  Lei 9.527/1997 text.
- **G-P5 — Pending reform.** PEC 38/2025 (administrative reform) would cap
  public agents' vacation at 30 days (teachers/health exempt; current members
  reportedly keep theirs). Not voted as of 2026-03. Revisit the 45/60-day
  options if it passes.

## Algorithm
- **G-A3 — Period overlap — RESOLVED (2026-07-10).** Overlap is defined on the
  full *rest span* `[start − leadingFree, end + trailingFree]` (not just booked
  days), so no calendar day is ever counted as rest twice. Core `bestAssignment`
  (`bridge/overlap.ts`) picks one conflict-free window per period maximizing
  summed rest; `CalendarView` seeds its selection from it (the old
  `Máx. possível` badge was later folded into `ResultHighlight`) and disables
  month options that would collide with another period's current pick.
- **G-A4 — Facultativos as a level.** Carnaval (seg/ter), Quarta de Cinzas and
  Corpus Christi are modeled as a 4th "facultativo" bucket, counted as days off
  by default (owner decision), each user-uncheckable. Strict-legal mode (only
  where a municipal/estadual law makes them holidays) was declined.

- **G-A1 — Efficiency definition edge cases.** How to rank ties, and whether
  "extra days" counts only future free days or also the weekend before the
  start. Reverse-engineered logic gives a base; needs product decision.
- **G-A2 — Split search cost.** Combinatorial size of valid partitions ×
  placements for 30 days / 3 blocks — is brute force fine or do we need
  pruning / a Web Worker? Measure before optimizing.

## Internationalization
- **G-I1 — Country model generality.** Does the `Region → City` two-level model
  fit non-Brazil jurisdictions (e.g. countries with provinces/counties)? Verify
  with the second country before locking the schema.
- **G-I2 — Working-week + week-start defaults** per country — source from
  `Intl`/CLDR or a maintained table?

## Product / legal
- **G-L1 — Branding distance from the reference app.** Confirm Feriadex has fully
  independent visual identity/copy (logic reuse is fine; design/marks are not).
- **G-L2 — Ads/monetization** model (the reference app used AdSense/FB pixel) — decide
  if/when Feriadex monetizes; affects privacy policy + consent (GDPR/LGPD).
  Consent infra and policy are ready (BACKLOG J1); when monetizing, the
  policy's "Cookies, estatísticas e anúncios" section must name the tools.
  Partly decided 2026-12-26: Pix donations are live (J5); ads deferred
  until the site ranks (MONETIZATION "Ads decision"). Open: when traffic
  justifies applying to AdSense.
