import type { ISODate } from "./calendar/date";

/** A non-working calendar day from some jurisdiction. */
export interface Holiday {
  date: ISODate;
  name: string;
  /** `custom` = added by the user (not from any official source). */
  level?: "national" | "regional" | "municipal" | "custom";
  /**
   * `"official"` = a legal holiday. `"optional"` = a widely-observed optional
   * point (ponto facultativo, e.g. Carnaval, Corpus Christi) that is not a
   * federal holiday but is commonly a day off. Defaults to official.
   */
  observance?: "official" | "optional";
  /** Short note, shown for optional points (e.g. why it's facultativo). */
  description?: string;
  /**
   * `"servants"` = a day off only for civil servants (servidores públicos),
   * e.g. a servants' statute or Dia do Servidor. Hidden unless the user picks
   * the civil-servant regime. Absent = everyone.
   */
  audience?: "servants";
}

/**
 * A candidate vacation block placed on the calendar.
 *
 * - `workingDaysSpent` — days inside the block you would otherwise work
 *   (the real cost). Weekends/holidays inside the block cost nothing.
 * - `leadingFree` / `trailingFree` — rest days immediately before/after the
 *   block that extend the continuous break "for free".
 * - `efficiency` — `totalRestDays / workingDaysSpent`: rest gained per working
 *   day sacrificed. Higher is better.
 */
export interface VacationWindow {
  startDate: ISODate;
  endDate: ISODate;
  /** Calendar span of the block (for a working-day block, not its day count). */
  lengthDays: number;
  workingDaysSpent: number;
  leadingFree: number;
  trailingFree: number;
  totalRestDays: number;
  efficiency: number;
  /**
   * Extra non-vacation days off spent in this stretch (banco de horas…), when
   * any: either attached around the block (they sit inside `leadingFree` /
   * `trailingFree`) or, for a block made only of them, its working days.
   */
  extraDates?: ISODate[];
  /**
   * The block was booked in working days (dias úteis, e.g. MG servants): rest
   * days inside it are free, not spent vacation days.
   */
  workingDaysOnly?: boolean;
}
