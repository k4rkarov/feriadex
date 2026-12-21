import { addDays, easterSunday, nthWeekdayOfMonth, type ISODate } from "@feriadex/core";
import type { HolidayRow } from "./data-loader";

const pad = (n: number): string => String(n).padStart(2, "0");

/** The date of a year-free holiday row in `year` (null: no such day that year). */
export function rowDate(h: HolidayRow, year: number): ISODate | null {
  if ("easter" in h) return addDays(easterSunday(year), h.easter);
  if ("nth" in h) {
    const d = nthWeekdayOfMonth(year, h.month, h.weekday, h.nth);
    return d && h.offset ? addDays(d, h.offset) : d;
  }
  return `${year}-${pad(h.month)}-${pad(h.day)}`;
}
