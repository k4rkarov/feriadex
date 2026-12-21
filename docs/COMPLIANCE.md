# Legal & HR Compliance — Vacation Rules (Brazil)

Maps each rule from CLT Art. 134 (current text, Lei 13.467/2017; base
Decreto-Lei 1.535/77) and the employer (RH) requirements to where it is
enforced in code. Keep this in sync when the split logic changes.

> **Work regime.** The app has a 3-way regime selector (PJ | CLT | Servidor);
> each regime is a `LaborPolicy` in `@feriadex/policies` (`PJ` / `CLT` /
> `SERVIDOR`) that drives validation and the start-day gate, and the header
> links the regime's law (`apps/web/lib/regime.ts`). The table below is the
> **CLT** policy. Under **PJ** the constraints are off (`maxPeriods=∞`, min
> blocks = 1, no §3), keeping only sum-to-total consistency. **Servidor** is
> below the table.

| Rule | Source | Where enforced | Status |
|---|---|---|---|
| Up to **3 periods** | CLT Art. 134 §1 | `validateScheme` + `CLT.maxPeriods=3` | ✅ |
| One period **≥ 14** consecutive days | CLT Art. 134 §1 | `validateScheme` + `CLT.minMainBlockDays=14` | ✅ |
| Other periods **≥ 5** consecutive days | CLT Art. 134 §1 | `validateScheme` + `CLT.minOtherBlockDays=5` | ✅ |
| Blocks **sum to the entitlement** | RH | `validateScheme` (sum check) | ✅ |
| **Order irrelevant** (multiset) | RH | scheme is an unordered `parts[]`; validation sorts | ✅ |
| **No start** in the 2 days before a holiday / weekly rest | CLT Art. 134 §3 | `core isAllowedStart` + `policies cltStartAllowed` → `allowStart` gate in `optimizeSingleBlock`/`solveSplit` | ✅ |
| Vacation starts on a **working day** | CLT Art. 134 §3 (implied) | `isAllowedStart` (rejects rest-day starts) | ✅ |
| Must **finish before the deadline** (período concessivo) | CLT / RH | `to` field is the deadline (labeled + hinted); all blocks placed within `[from, to]`; a block that cannot fit surfaces a "não cabe no prazo" error | ✅ |
| **Whole period scheduled together** (not piecemeal) | RH | `solveSplit` resolves the entire scheme in one pass | ✅ |
| **Abono pecuniário** — sell up to 1/3 (e.g. 30→20) | CLT Art. 143 | Now **implicit**: the user enters "Dias disponíveis" (net of any abono). `maxSellBackDays` still exists in the policy for future explicit UI. | ✅ (implicit) |
| **Split into N periods** | CLT §1 / RH | "Dividir em" (max 3 for CLT); `buildSchemes` ranks every valid partition by total rest (scheme tabs). PJ builds its blocks by hand; servidor gets suggestions plus "Montar o meu". | ✅ |
| **Half-day points not counted** | — | Quarta-feira de Cinzas (until 14h) is excluded — not a full day off. | ✅ |

## Servidor público

Two bonds (`Vínculo`): **estatutário** (`fp`, rules below) and **celetista**
(`fpc`, empregado público: the CLT table above; servants-only days listed but
unchecked by default — `optIn`, share param `inc`). The estatutário
"Dias disponíveis" menu (`ENTITLEMENTS_OF.fp` in `apps/web/lib/regime.ts`)
picks a policy per category:

| Option | Policy | Source | Rules |
|---|---|---|---|
| 30 dias (regra geral) | `SERVIDOR` | Lei 8.112/1990 art. 77 | up to 3 periods, no minimum (suggestions use blocks ≥5, `suggestMinBlockDays`; "Montar o meu" allows any) |
| 45 dias (docentes federais) | `SERVIDOR_DOCENTE` | Lei 12.772/2012 art. 36 | "parceladamente" — app keeps 3 periods |
| 60 dias (magistratura e MP) | `MAGISTRATURA_MP` | LC 35/1979 art. 66–67; LC 75/1993 art. 220; Lei 8.625/1993 art. 51 | whole or 30 + 30 (CNJ/CJF rules allowing smaller periods not modeled) |
| 20 + 20 (raios X) | `SERVIDOR_RAIOS_X` | Lei 8.112 art. 79; Lei 1.234/1950 art. 1º b | `fixedParts` [20, 20], `blockPerSlice`: one block per half of the search window (core `splitRange`) |
| 25 dias úteis (MG) | `SERVIDOR_MG` | Lei 869/1952 art. 152; Decreto 44.693/2007 art. 2º §1º | `countsWorkingDays`: blocks in working days (core `unit: "working"`, `workingSpan`); up to 2 periods ≥10 |
| Outro valor | `SERVIDOR` | — | accumulated vacation / own statute |

Not modeled: MG teachers (Lei 7.109/1977 art. 129, 60 days tied to the
school calendar), municipal statutes (e.g. a city allowing only 2 × 15 — use
"Montar o meu"). DPU and AGU members have 30 days (60-day rules revoked).

| Rule | Source | Where enforced | Status |
|---|---|---|---|
| 30 days, split into **up to 3 periods**, no minimum size | Art. 77 §3 | `SERVIDOR.maxPeriods=3`, min blocks = 1; block editor capped at 3 (`SplitEditor` `maxBlocks`) | ✅ |
| **No sell-back** (abono is CLT Art. 143) | Art. 77 | `SERVIDOR.allowSellBack=false` | ✅ |
| No start-day restriction (§3 is CLT) | — | `SERVIDOR.vacationStartAllowed` undefined | ✅ |
| **Servants-only days off** (Dia do Servidor 28/10, art. 236; GO statute; PR 19/12) | Art. 236 / state laws | `Holiday.audience = "servants"`; `loadHolidays(…, servant)` drops them for PJ/CLT; listed as facultativos (uncheckable) for Servidor, description says who it's valid for | ✅ |

All CLT Art. 134 + RH rules and the abono are now enforced. Remaining polish is
UX, not compliance.

## Notes
- The 30-day RH presets (`14+11+5`, `20+5+5`, `15+5+10`, `15+15`, `14+7+9`) and
  20-day presets (`14+6`, `15+5`, with 10-day abono) live in `CLT.presets`
  (`packages/policies/src/packs/br/clt.ts`) and are validated in tests.
- The §3 start rule is generic in core (`isAllowedStart(cal, date, blackoutDays)`);
  the Brazilian `blackoutDays = 2` binding is in the policy pack.
- **Deadline**: make the UI bind the search end date to the employee's
  return-limit so "finish before it expires" is guaranteed, and surface it
  explicitly (currently the period `to` field carries this implicitly).
