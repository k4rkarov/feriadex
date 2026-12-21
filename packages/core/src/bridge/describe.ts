import type { Calendar } from "../calendar/calendar";
import { addDays, compareDate, eachDay, type ISODate } from "../calendar/date";
import type { VacationWindow } from "../types";

/**
 * How a day in a vacation window's continuous rest stretch is spent:
 * - `vacation` — a day inside the block (a spent vacation day),
 * - `extra` — a free flanking rest day (weekend / weekly rest),
 * - `extra-holiday` — a free flanking day that is a holiday,
 * - `extra-day` — a spent extra (non-vacation) day off, e.g. banco de horas.
 */
export type DayKind = "vacation" | "extra" | "extra-holiday" | "extra-day";

export interface DayMark {
  date: ISODate;
  kind: DayKind;
}

/**
 * Classify every day of a window's continuous rest stretch
 * `[start − leadingFree … end + trailingFree]` for the calendar view.
 * Feeds the month-grid coloring (azul / roxo / vermelho).
 */
export function describeWindow(cal: Calendar, w: VacationWindow): DayMark[] {
  const first = addDays(w.startDate, -w.leadingFree);
  const last = addDays(w.endDate, w.trailingFree);
  const extraDays = new Set(w.extraDates ?? []);
  const extrasOnly = extraDays.has(w.startDate);
  return eachDay(first, last).map((date) => {
    if (extraDays.has(date)) return { date, kind: "extra-day" };
    const inBlock =
      compareDate(date, w.startDate) >= 0 && compareDate(date, w.endDate) <= 0;
    // A block made only of extra days has rest days inside it: those are free.
    // Ditto for a block booked in working days (dias úteis).
    if (inBlock && !extrasOnly && !(w.workingDaysOnly && cal.isRestDay(date))) {
      return { date, kind: "vacation" };
    }
    return { date, kind: cal.isHoliday(date) ? "extra-holiday" : "extra" };
  });
}
