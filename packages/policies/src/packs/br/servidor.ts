import type { LaborPolicy } from "../../policy";

/**
 * Brazil — federal civil servant (servidor público), Lei nº 8.112/1990.
 *
 * Art. 77: 30 days a year; §3 allows splitting into up to 3 periods at the
 * servant's request, with no minimum block size in the law. No sell-back
 * (abono pecuniário is a CLT right, Art. 143; art. 78 §1 of the federal
 * statute is not applied in practice — see KNOWLEDGE_GAPS G-P4) and no start-day restriction
 * (CLT Art. 134 §3 does not apply). State/municipal statutes may differ; this
 * pack is the federal baseline.
 */
export const SERVIDOR: LaborPolicy = {
  id: "br-servidor",
  countryCode: "BR",
  label: "Servidor público — Lei nº 8.112/1990",
  annualDays: 30,
  maxPeriods: 3,
  minMainBlockDays: 1,
  minOtherBlockDays: 1,
  suggestMinBlockDays: 5,
  allowSellBack: false,
  maxSellBackFraction: 0,
  vacationStartAllowed: undefined,
  presets: [
    { totalDays: 30, parts: [30] },
    { totalDays: 30, parts: [15, 15] },
    { totalDays: 30, parts: [10, 10, 10] },
  ],
};

/**
 * Federal teachers (magistério federal, universities and EBTT) — Lei nº
 * 12.772/2012, art. 36: 45 days a year, "poderão ser gozadas parceladamente".
 * The law sets no number of periods; the app keeps the statute's 3.
 */
export const SERVIDOR_DOCENTE: LaborPolicy = {
  ...SERVIDOR,
  id: "br-servidor-docente",
  label: "Docente federal — Lei nº 12.772/2012, art. 36",
  annualDays: 45,
  presets: [
    { totalDays: 45, parts: [45] },
    { totalDays: 45, parts: [30, 15] },
    { totalDays: 45, parts: [15, 15, 15] },
  ],
};

/**
 * Judges and prosecutors — LOMAN (LC 35/1979) art. 66–67 and LC 75/1993
 * art. 220 (MP; state MP via Lei 8.625/1993 art. 51): 60 days a year, whole
 * or in two periods of 30. Court rules (CNJ/CJF) may allow smaller periods.
 */
export const MAGISTRATURA_MP: LaborPolicy = {
  ...SERVIDOR,
  id: "br-magistratura-mp",
  label: "Magistratura e Ministério Público — LC 35/1979, art. 66; LC 75/1993, art. 220",
  annualDays: 60,
  maxPeriods: 2,
  minMainBlockDays: 30,
  minOtherBlockDays: 30,
  suggestMinBlockDays: undefined,
  presets: [
    { totalDays: 60, parts: [60] },
    { totalDays: 60, parts: [30, 30] },
  ],
};

/**
 * X-ray / radioactive-substance operators — Lei 8.112/1990 art. 79 and Lei
 * 1.234/1950 art. 1º "b": 20 consecutive days per semester of activity, no
 * accumulation. Modeled as two fixed 20-day blocks, one in each half of the
 * search window.
 */
export const SERVIDOR_RAIOS_X: LaborPolicy = {
  ...SERVIDOR,
  id: "br-servidor-raios-x",
  label: "Raios X / substâncias radioativas — Lei nº 8.112/1990, art. 79",
  annualDays: 40,
  maxPeriods: 2,
  minMainBlockDays: 20,
  minOtherBlockDays: 20,
  suggestMinBlockDays: undefined,
  fixedParts: [20, 20],
  blockPerSlice: true,
  presets: [{ totalDays: 40, parts: [20, 20] }],
};

/**
 * Minas Gerais state servants — Lei 869/1952 art. 152: 25 working days (dias
 * úteis) a year, no accumulation; Decreto 44.693/2007 art. 2º §1º (wording of
 * Decreto 44.700/2008): up to 2 periods, none under 10 working days.
 */
export const SERVIDOR_MG: LaborPolicy = {
  ...SERVIDOR,
  id: "br-servidor-mg",
  label: "Servidor estadual de MG — Lei nº 869/1952, art. 152",
  annualDays: 25,
  countsWorkingDays: true,
  maxPeriods: 2,
  minMainBlockDays: 10,
  minOtherBlockDays: 10,
  suggestMinBlockDays: undefined,
  presets: [
    { totalDays: 25, parts: [25] },
    { totalDays: 25, parts: [15, 10] },
  ],
};
