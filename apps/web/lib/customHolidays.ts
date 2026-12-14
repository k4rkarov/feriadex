import { compareDate, type Holiday } from "@feriadex/core";
import { isISODate } from "./brDate";
import { MAX_CUSTOM_HOLIDAYS, MAX_CUSTOM_NAME } from "./limits";

/** A holiday the user created ("Meus feriados"), saved in the browser. */
export interface CustomHoliday {
  /** ISO date; for a yearly holiday only month/day matter. */
  date: string;
  name: string;
  /** Repeats every year on the same day/month. */
  yearly: boolean;
}

const KEY = "feriadex:customHolidays";

/** Trimmed, single-spaced, without the share-link separators, bounded. */
export function cleanName(raw: string): string {
  // Control characters and the share-link separators become spaces.
  const safe = [...raw]
    .map((ch) => (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 || ch === "|" || ch === "~" ? " " : ch))
    .join("");
  return safe
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_CUSTOM_NAME);
}

/** Same date + name (+ repetition) = the same holiday. */
export const customKey = (h: CustomHoliday): string =>
  `${h.yearly ? h.date.slice(5) : h.date}|${h.yearly ? "y" : "o"}|${h.name}`;

/** Validate untrusted entries (storage, shared links): drop bad ones, dedupe, cap. */
export function sanitizeCustom(list: unknown): CustomHoliday[] {
  if (!Array.isArray(list)) return [];
  const out: CustomHoliday[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.date !== "string" || !isISODate(r.date) || typeof r.name !== "string") continue;
    const name = cleanName(r.name);
    if (!name) continue;
    const h: CustomHoliday = { date: r.date, name, yearly: r.yearly === true };
    const k = customKey(h);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(h);
    if (out.length >= MAX_CUSTOM_HOLIDAYS) break;
  }
  return out;
}

/** `a` plus the entries of `b` it doesn't have yet (capped). */
export function mergeCustom(a: CustomHoliday[], b: CustomHoliday[]): CustomHoliday[] {
  return sanitizeCustom([...a, ...b]);
}

export function loadCustom(): CustomHoliday[] {
  try {
    return sanitizeCustom(JSON.parse(window.localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return [];
  }
}

export function saveCustom(list: CustomHoliday[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage unavailable/full — best-effort only
  }
}

/**
 * The dates the custom holidays fall on within `[from, to]`: one-off ones on
 * their date, yearly ones on the same day/month every year (Feb 29 only in
 * leap years).
 */
export function expandCustom(list: CustomHoliday[], from: string, to: string): Holiday[] {
  const out: Holiday[] = [];
  const inRange = (d: string) => compareDate(d, from) >= 0 && compareDate(d, to) <= 0;
  for (const h of list) {
    const dates = h.yearly
      ? Array.from(
          { length: Number(to.slice(0, 4)) - Number(from.slice(0, 4)) + 1 },
          (_, i) => `${Number(from.slice(0, 4)) + i}-${h.date.slice(5)}`,
        ).filter(isISODate)
      : [h.date];
    for (const date of dates.filter(inRange)) {
      out.push({ date, name: h.name, level: "custom", observance: "official" });
    }
  }
  return out.sort((a, b) => compareDate(a.date, b.date));
}

/** Share-link form: `2027-06-12*~Nome|2027-07-01~Outro` (`*` = yearly). */
export function encodeCustom(list: CustomHoliday[]): string {
  return list.map((h) => `${h.date}${h.yearly ? "*" : ""}~${h.name}`).join("|");
}

export function decodeCustom(raw: string): CustomHoliday[] {
  return sanitizeCustom(
    raw
      .split("|")
      .slice(0, MAX_CUSTOM_HOLIDAYS)
      .map((e) => /^(\d{4}-\d{2}-\d{2})(\*?)~(.+)$/.exec(e))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => ({ date: m[1], yearly: m[2] === "*", name: m[3] })),
  );
}
