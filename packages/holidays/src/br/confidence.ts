import type { Holiday } from "@feriadex/core";

/**
 * How much to trust a municipal holiday from the dataset:
 * - `verified`  — its legal basis (law/decree) is cited in `description`;
 * - `community` — named by the open community dataset, no law cited;
 * - `unknown`   — the dataset only says "Feriado Municipal" (date unconfirmed).
 */
export type HolidayConfidence = "verified" | "community" | "unknown";

const GENERIC_NAME = "Feriado Municipal";
const LAW = /^(Leis?|Decreto|Art\.|Lei Orgânica)\b/;

export function holidayConfidence(h: Holiday): HolidayConfidence {
  if (h.description && LAW.test(h.description)) return "verified";
  return h.name === GENERIC_NAME ? "unknown" : "community";
}
