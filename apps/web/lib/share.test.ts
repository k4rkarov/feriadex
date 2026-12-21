import { describe, expect, it } from "vitest";
import { encodeStudy, parseStudy, type Study } from "./share";

const study: Study = {
  uf: "RJ",
  city: 3304557,
  regime: "clt",
  availableDays: 30,
  div: [14, 11, 5],
  banco: 2,
  bancoMode: "separate",
  bancoRule: { kind: "month", month: 2 },
  bancoTarget: 1,
  from: "2026-12-10",
  to: "2027-12-09",
  week: [false, true, true, true, true, true, false],
  excluded: ["2027-04-23"],
  picks: ["2027-08-02", "2028-02-07"],
  custom: [{ date: "2027-03-12", name: "Aniversário, cidade", yearly: true }],
};

describe("parseStudy", () => {
  it("round-trips a valid study", () => {
    expect(parseStudy(encodeStudy(study))).toEqual(study);
  });

  it("round-trips an attached banco with any date", () => {
    const s = { ...study, bancoMode: "attach" as const, bancoRule: { kind: "any" as const }, bancoTarget: "separate" as const };
    expect(parseStudy(encodeStudy(s))).toEqual({ ...s, bancoMode: undefined, bancoRule: undefined });
  });

  it("omits banco defaults (attach, any date, suggested target)", () => {
    const qs = encodeStudy({ ...study, bancoMode: "attach", bancoRule: { kind: "any" }, bancoTarget: null });
    expect(qs).not.toMatch(/bm=|bq=|bp=/);
  });

  it("drops malformed banco params", () => {
    const p = parseStudy("bq=m_13&bp=9");
    expect(p.bancoRule).toBeUndefined();
    expect(p.bancoTarget).toBeUndefined();
    expect(parseStudy("bq=r_2027-02-01_2027-02-28").bancoRule).toBeUndefined();
    expect(parseStudy("bq=d_2027-02-10").bancoRule).toBeUndefined();
    expect(parseStudy("bm=j").bancoMode).toBe("attach"); // links from before "s" only
  });

  it("drops malformed dates instead of passing them on", () => {
    expect(parseStudy("de=foo&ate=2026-13-45")).toEqual({});
  });

  it("drops out-of-bounds numbers", () => {
    const p = parseStudy("dias=100000&banco=99999&city=abc&div=1-x-3");
    expect(p.availableDays).toBeUndefined();
    expect(p.banco).toBeUndefined();
    expect(p.city).toBeNull();
    expect(p.div).toBeUndefined();
  });

  it("round-trips each regime and reads old clt links", () => {
    for (const regime of ["pj", "clt", "fp"] as const) {
      expect(parseStudy(encodeStudy({ ...study, regime })).regime).toBe(regime);
    }
    expect(parseStudy("clt=1").regime).toBe("clt");
    expect(parseStudy("clt=0").regime).toBe("pj");
    expect(parseStudy("reg=xx").regime).toBeUndefined();
  });

  it("round-trips celetista servant, menu id, own blocks and opt-ins", () => {
    const back = parseStudy(
      encodeStudy({ ...study, regime: "fpc", entitlement: "doc", ownBlocks: true, optIn: ["2027-10-28"] }),
    );
    expect(back).toMatchObject({ regime: "fpc", entitlement: "doc", ownBlocks: true, optIn: ["2027-10-28"] });
    expect(parseStudy("cat=../x&inc=bad,2027-10-28")).toEqual({ optIn: ["2027-10-28"] });
  });

  it("only accepts known states", () => {
    expect(parseStudy("uf=__proto__").uf).toBeUndefined();
    expect(parseStudy("uf=SP").uf).toBe("SP");
  });

  it("drops picks when any date is malformed", () => {
    expect(parseStudy("ini=2027-08-02,nope").picks).toBeUndefined();
  });

  it("filters invalid excluded dates", () => {
    expect(parseStudy("exc=2027-01-01,nope,2027-02-30").excluded).toEqual(["2027-01-01"]);
  });
});
