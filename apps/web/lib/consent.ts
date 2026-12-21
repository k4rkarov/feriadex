/**
 * LGPD consent for optional scripts (analytics, ads). Nothing optional is
 * loaded today: a category exists only when its script is configured at
 * build time, and the banner shows only when at least one does. Scripts must
 * render through `ConsentGate` so they load only after an explicit "yes".
 */

export type ConsentCategory = "analytics" | "ads";

/** Categories whose script is configured in this build. */
export const CONSENT_CATEGORIES: readonly ConsentCategory[] = [
  ...(process.env.NEXT_PUBLIC_GA_ID ? (["analytics"] as const) : []),
  ...(process.env.NEXT_PUBLIC_ADSENSE_CLIENT ? (["ads"] as const) : []),
];

/** Bump when the categories or their purpose change: asks again. */
export const CONSENT_VERSION = 1;
const KEY = "feriadex:consent";

export interface ConsentChoice {
  v: number;
  analytics: boolean;
  ads: boolean;
}

/** Stored choice, or null when none (or from an older version / malformed). */
export function readConsent(): ConsentChoice | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (
      raw?.v === CONSENT_VERSION &&
      typeof raw.analytics === "boolean" &&
      typeof raw.ads === "boolean"
    ) {
      return { v: raw.v, analytics: raw.analytics, ads: raw.ads };
    }
  } catch {
    // Storage blocked or malformed: treat as no choice (nothing loads).
  }
  return null;
}

export function writeConsent(c: Omit<ConsentChoice, "v">): ConsentChoice {
  const choice = { v: CONSENT_VERSION, analytics: c.analytics, ads: c.ads };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
  return choice;
}
