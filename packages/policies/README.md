# @feriadex/policies

Labor-policy packs per jurisdiction. Each pack encodes the rules that constrain
valid vacation split schemes: min block sizes, max periods, deadlines, sell-back
(abono), default working week, and employer (RH) presets.

- `src/policy.ts` — `LaborPolicy` interface + `SplitScheme` model.
- `src/packs/br/` — Brazil packs: `clt.ts` (CLT Art. 134 floor + common RH
  presets), `pj.ts` (free regime), `servidor.ts` (civil servants: `SERVIDOR` Lei
  8.112/1990 art. 77, `SERVIDOR_DOCENTE` 45 days, `MAGISTRATURA_MP` 60 days,
  `SERVIDOR_RAIOS_X` 20 + 20 per semester, `SERVIDOR_MG` 25 working days).
- `src/index.ts` — public entry.

Adding a jurisdiction = new pack here, no engine change.
Depends on `@feriadex/core` for types only.
