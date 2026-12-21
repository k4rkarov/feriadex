import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CONSENT_CATEGORIES, CONSENT_VERSION, readConsent, writeConsent } from "./consent";

let store: Record<string, string> = {};
beforeEach(() => {
  store = {};
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
  };
});
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("consent", () => {
  it("no optional script is configured by default (no banner)", () => {
    expect(CONSENT_CATEGORIES).toEqual([]);
  });

  it("starts with no choice and stores an explicit one", () => {
    expect(readConsent()).toBeNull();
    writeConsent({ analytics: true, ads: false });
    expect(readConsent()).toEqual({ v: CONSENT_VERSION, analytics: true, ads: false });
  });

  it("asks again after a version bump or bad data", () => {
    store["feriadex:consent"] = JSON.stringify({ v: CONSENT_VERSION - 1, analytics: true, ads: true });
    expect(readConsent()).toBeNull();
    store["feriadex:consent"] = "{oops";
    expect(readConsent()).toBeNull();
  });
});
