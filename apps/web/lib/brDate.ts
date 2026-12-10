import { toISO, toUTC, type ISODate } from "@feriadex/core";

/** `YYYY-MM-DD` → `DD/MM/YYYY`. */
export const brDate = (iso: ISODate): string => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

/** True for a real calendar day in `YYYY-MM-DD` form (year ≥ 1900). */
export const isISODate = (text: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number(text.slice(0, 4)) < 1900) return false;
  return toISO(toUTC(text)) === text;
};

/**
 * `DD/MM/YYYY` → `YYYY-MM-DD`, or `null` when incomplete or not a real
 * calendar day (e.g. 31/02/2027).
 */
export const parseBrDate = (text: string): ISODate | null => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [, d, m, y] = match;
  const iso = `${y}-${m}-${d}`;
  return isISODate(iso) ? iso : null;
};

/** Keep only digits and insert the slashes: `10122026` → `10/12/2026`. */
export const maskBrDate = (text: string): string => {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};
