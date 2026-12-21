import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadRecents } from "./recents";

const KEY = "feriadex:recents";
const base = {
  uf: "GO",
  city: null,
  availableDays: 30,
  div: [28, 1, 1],
  banco: 0,
  bancoMode: "attach",
  bancoRule: { kind: "any" },
  bancoTarget: null,
  from: "2027-01-01",
  to: "2027-12-31",
  week: [false, true, true, true, true, true, false],
  excluded: [],
  picks: [],
  custom: [],
};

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

const put = (study: object) => {
  store[KEY] = JSON.stringify([{ study, savedAt: 1 }]);
};

describe("loadRecents", () => {
  it("keeps the regime-era fields (opt-ins, menu id, own blocks)", () => {
    put({ ...base, regime: "fpc", optIn: ["2027-10-28"], entitlement: "doc", ownBlocks: true });
    expect(loadRecents()[0]!.study).toMatchObject({
      regime: "fpc",
      optIn: ["2027-10-28"],
      entitlement: "doc",
      ownBlocks: true,
    });
  });

  it("reads entries saved with the old clt flag", () => {
    put({ ...base, clt: false });
    expect(loadRecents()[0]!.study.regime).toBe("pj");
    put({ ...base, clt: true });
    expect(loadRecents()[0]!.study.regime).toBe("clt");
  });
});
