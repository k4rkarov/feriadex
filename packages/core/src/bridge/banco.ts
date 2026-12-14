import type { Calendar } from "../calendar/calendar";
import { addDays, compareDate, diffDays, type ISODate } from "../calendar/date";
import type { VacationWindow } from "../types";

/**
 * Extra days off that are not vacation (banco de horas, a birthday day off…).
 * They are spent only on working days — a rest day between two of them costs
 * nothing — and each must satisfy `allowed`, which the caller builds from the
 * date rule AND the search window bounds.
 */
export interface ExtraDays {
  days: number;
  allowed: (date: ISODate) => boolean;
}

/** Count consecutive rest days starting at `from`, stepping by `dir`. */
function restRun(cal: Calendar, from: ISODate, dir: 1 | -1): number {
  let n = 0;
  for (let d = from; cal.isRestDay(d); d = addDays(d, dir)) n++;
  return n;
}

/**
 * Walk outward from `edge` (the first day past a rest span, direction `dir`)
 * placing up to `max` extra days on working days. `ext[k]` is how far the
 * span grows (in days, incl. the rest days that then come free) after placing
 * `k` extra days; `dates[k]` the dates used. Stops at the first working day
 * that `allowed` rejects, so `ext.length - 1` is the most that fit.
 */
function growSpan(
  cal: Calendar,
  edge: ISODate,
  dir: 1 | -1,
  max: number,
  allowed: (date: ISODate) => boolean,
): { ext: number[]; dates: ISODate[] } {
  const ext = [0];
  const dates: ISODate[] = [];
  let d = edge;
  let grown = 0;
  while (dates.length < max) {
    // `edge` and every later step land on a working day (a rest run was
    // just consumed), so each step spends one extra day.
    if (!allowed(d)) break;
    dates.push(d);
    grown++;
    const free = restRun(cal, addDays(d, dir), dir);
    grown += free;
    ext.push(grown);
    d = addDays(d, dir * (free + 1));
  }
  return { ext, dates };
}

/**
 * Attach the extra days to a vacation window, right before and/or after its
 * rest span, picking the before/after split that yields the most rest. The
 * vacation block itself is unchanged (so legal rules on it still hold); the
 * returned window's `leadingFree`/`trailingFree` grow to cover the extra days
 * and the rest they unlock, and `extraDates` lists the days spent.
 *
 * Returns null when the days can't all be placed (e.g. outside their rule).
 */
export function attachExtraDays(
  cal: Calendar,
  w: VacationWindow,
  extra: ExtraDays,
): VacationWindow | null {
  const k = extra.days;
  if (k <= 0) return w;
  const spanStart = addDays(w.startDate, -w.leadingFree);
  const spanEnd = addDays(w.endDate, w.trailingFree);
  const before = growSpan(cal, addDays(spanStart, -1), -1, k, extra.allowed);
  const after = growSpan(cal, addDays(spanEnd, 1), 1, k, extra.allowed);

  // Prefer more rest; on a tie, put more days after the block (b ascending).
  let bestB = -1;
  let bestExt = -1;
  for (let b = 0; b <= k; b++) {
    const a = k - b;
    if (b >= before.ext.length || a >= after.ext.length) continue;
    const ext = before.ext[b]! + after.ext[a]!;
    if (ext > bestExt) {
      bestExt = ext;
      bestB = b;
    }
  }
  if (bestB < 0) return null;

  const a = k - bestB;
  const leadingFree = w.leadingFree + before.ext[bestB]!;
  const trailingFree = w.trailingFree + after.ext[a]!;
  const totalRestDays = w.lengthDays + leadingFree + trailingFree;
  const spent = w.workingDaysSpent + k;
  return {
    ...w,
    leadingFree,
    trailingFree,
    totalRestDays,
    efficiency: spent > 0 ? totalRestDays / spent : Infinity,
    extraDates: [...before.dates.slice(0, bestB).reverse(), ...after.dates.slice(0, a)],
  };
}

/**
 * Every placement of the extra days as a block of their own inside
 * `[from, to]`: starting on each allowed working day, spend `days` working
 * days in a row (rest days in between come free). The window's block is the
 * calendar range from the first to the last extra day.
 */
export function extraDaysBlocks(
  cal: Calendar,
  extra: ExtraDays,
  from: ISODate,
  to: ISODate,
): VacationWindow[] {
  const out: VacationWindow[] = [];
  if (extra.days <= 0) return out;
  const inWindow = (d: ISODate) =>
    compareDate(d, from) >= 0 && compareDate(d, to) <= 0 && extra.allowed(d);
  for (let start = from; compareDate(start, to) <= 0; start = addDays(start, 1)) {
    if (!cal.isWorkingDay(start) || !inWindow(start)) continue;
    const { dates } = growSpan(cal, start, 1, extra.days, inWindow);
    if (dates.length < extra.days) continue;
    const endDate = dates[dates.length - 1]!;
    const lengthDays = diffDays(endDate, start) + 1;
    const leadingFree = restRun(cal, addDays(start, -1), -1);
    const trailingFree = restRun(cal, addDays(endDate, 1), 1);
    const totalRestDays = lengthDays + leadingFree + trailingFree;
    out.push({
      startDate: start,
      endDate,
      lengthDays,
      workingDaysSpent: extra.days,
      leadingFree,
      trailingFree,
      totalRestDays,
      efficiency: totalRestDays / extra.days,
      extraDates: dates,
    });
  }
  return out;
}
