import { compareDate, type ISODate } from "./date";

/**
 * Where a set of extra days off (e.g. banco de horas, a birthday day off) may
 * be placed. Pure data, so it can be stored/shared and evaluated anywhere.
 *
 * - `any`   — any date.
 * - `month` — any date in a given month (1–12), every year (e.g. birthday month).
 * - `range` — any date in `[from, to]` (inclusive).
 * - `dates` — only the listed dates.
 */
export type DateRule =
  | { kind: "any" }
  | { kind: "month"; month: number }
  | { kind: "range"; from: ISODate; to: ISODate }
  | { kind: "dates"; dates: readonly ISODate[] };

export const ANY_DATE: DateRule = { kind: "any" };

/** Does `rule` allow `date`? */
export function ruleAllows(rule: DateRule, date: ISODate): boolean {
  switch (rule.kind) {
    case "any":
      return true;
    case "month":
      return Number(date.slice(5, 7)) === rule.month;
    case "range":
      return compareDate(date, rule.from) >= 0 && compareDate(date, rule.to) <= 0;
    case "dates":
      return rule.dates.includes(date);
  }
}
