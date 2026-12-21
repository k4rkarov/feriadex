import type { Holiday } from "@feriadex/core";
import { DEFAULT_BASE_URL, loadUfData } from "./data-loader";
import { rowDate } from "./row-date";

/**
 * Municipal holidays for a city (by IBGE code) in a year range. Holidays are
 * stored year-free — `{month, day}`, Easter-relative `{easter}` or a weekday
 * rule `{month, nth, weekday, offset?}` (see `HolidayRow`), plus
 * `name` and `description?` (legal basis) — and
 * expanded to ISO dates on demand for the requested range. Lazy per-UF.
 */
export async function brMunicipalHolidays(
  uf: string,
  ibge: number,
  fromYear: number,
  toYear: number,
  baseUrl: string = DEFAULT_BASE_URL,
): Promise<Holiday[]> {
  const data = await loadUfData(uf, baseUrl);
  const city = data[String(ibge)];
  if (!city) return [];

  const out: Holiday[] = [];
  for (const h of city.holidays) {
    for (let y = fromYear; y <= toYear; y++) {
      const date = rowDate(h, y);
      if (!date) continue;
      out.push({
        date,
        name: h.name,
        ...(h.description ? { description: h.description } : {}),
        level: "municipal",
        observance: "official",
      });
    }
  }

  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}
