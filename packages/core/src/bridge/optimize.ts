import type { Calendar } from "../calendar/calendar";
import { addDays, compareDate, type ISODate } from "../calendar/date";
import type { VacationWindow } from "../types";
import { evaluateWindow } from "./evaluate";

export interface OptimizeOptions {
  /** Block length, in calendar days (default) or working days (`unit`). */
  lengthDays: number;
  /**
   * `"working"`: the block is `lengthDays` working days (dias úteis), so it
   * starts on a working day and its span grows over the rest days inside it.
   */
  unit?: "calendar" | "working";
  /** Earliest allowed start date (inclusive). */
  from: ISODate;
  /** Latest allowed end date (inclusive). */
  to: ISODate;
  /** Max windows to return (default 10). Use Infinity for all. */
  limit?: number;
  /**
   * Optional legality/eligibility gate for a start date (e.g. CLT Art. 134 §3).
   * When provided, only start dates for which it returns true are considered.
   */
  allowStart?: (startDate: ISODate, cal: Calendar) => boolean;
}

/**
 * Rank windows: highest efficiency first; break ties by fewer working days
 * spent, then by earlier start date (deterministic).
 */
export function rankWindows(a: VacationWindow, b: VacationWindow): number {
  if (b.efficiency !== a.efficiency) return b.efficiency - a.efficiency;
  if (a.workingDaysSpent !== b.workingDaysSpent) {
    return a.workingDaysSpent - b.workingDaysSpent;
  }
  return compareDate(a.startDate, b.startDate);
}

/**
 * Scan every candidate start date in `[from, to]` for a single vacation block
 * and return the best windows, most efficient first.
 */
export function optimizeSingleBlock(
  cal: Calendar,
  opts: OptimizeOptions,
): VacationWindow[] {
  const { lengthDays, from, to, limit = 10, allowStart } = opts;
  if (!Number.isInteger(lengthDays) || lengthDays < 1) {
    throw new Error(`lengthDays must be a positive integer, got ${lengthDays}`);
  }
  const windows: VacationWindow[] = [];
  if (opts.unit === "working") {
    for (let start = from; compareDate(start, to) <= 0; start = addDays(start, 1)) {
      if (!cal.isWorkingDay(start)) continue;
      if (allowStart && !allowStart(start, cal)) continue;
      const span = workingSpan(cal, start, lengthDays, to);
      if (span === null) break; // later starts end even later
      windows.push({ ...evaluateWindow(cal, start, span), workingDaysOnly: true });
    }
    windows.sort(rankWindows);
    return Number.isFinite(limit) ? windows.slice(0, limit) : windows;
  }
  for (
    let start = from;
    compareDate(addDays(start, lengthDays - 1), to) <= 0;
    start = addDays(start, 1)
  ) {
    if (allowStart && !allowStart(start, cal)) continue;
    windows.push(evaluateWindow(cal, start, lengthDays));
  }
  windows.sort(rankWindows);
  return Number.isFinite(limit) ? windows.slice(0, limit) : windows;
}

/**
 * Calendar span of a block of `n` working days starting at `start`, or null
 * when its last working day would fall after `to`.
 */
export function workingSpan(cal: Calendar, start: ISODate, n: number, to: ISODate): number | null {
  let count = 0;
  let span = 0;
  for (let d = start; compareDate(d, to) <= 0; d = addDays(d, 1)) {
    span++;
    if (cal.isWorkingDay(d) && ++count === n) return span;
  }
  return null;
}
