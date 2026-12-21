import { describe, expect, it } from "vitest";
import { brStateHolidays } from "../src/br/estadual";
import { brProviderFor } from "../src/br/provider";

describe("brStateHolidays (computed, any year)", () => {
  it("computes RJ São Jorge and Carnaval for any year, with their laws cited", () => {
    const rj = brStateHolidays("RJ", 2027);
    expect(rj).toEqual([
      {
        date: "2027-02-09", // Easter 2027-03-28 − 47
        name: "Carnaval",
        description: "Lei nº 5.243/2008",
        level: "regional",
        observance: "official",
      },
      {
        date: "2027-04-23",
        name: "Dia de São Jorge",
        description: "Lei nº 5.198/2008",
        level: "regional",
        observance: "official",
      },
      {
        date: "2027-05-27", // Corpus Christi = Easter + 60
        name: "Corpus Christi",
        description: "Lei nº 11.002/2025 (validada pelo STF na ADI 7898)",
        level: "regional",
        observance: "official",
      },
    ]);
  });

  it("computes PE Data Magna as a fixed March 6 (now Lei nº 16.241/2017, art. 49)", () => {
    expect(brStateHolidays("PE", 2026)[0]?.date).toBe("2026-03-06");
    expect(brStateHolidays("PE", 2026)[0]?.description).toBe("Lei nº 16.241/2017, art. 49");
    expect(brStateHolidays("PE", 2027)[0]?.date).toBe("2027-03-06");
  });

  it("does not emit holidays removed during the 2026-07-13 legal-basis correction", () => {
    // PB: "Memória de João Pessoa" (Jul 26) was abolished by Lei nº 10.601/2015.
    expect(brStateHolidays("PB", 2026).some((h) => h.date.endsWith("-07-26"))).toBe(false);
    // PI: "Batalha do Jenipapo" (Mar 13) was never an actual state holiday.
    expect(brStateHolidays("PI", 2026).some((h) => h.date.endsWith("-03-13"))).toBe(false);
    // RO: "Dia do Evangélico" (Jun 18) was declared unconstitutional (STF ADI 3940/2020).
    expect(brStateHolidays("RO", 2026).some((h) => h.date.endsWith("-06-18"))).toBe(false);
  });

  it("computes ES N. Sra. da Penha on Easter + 8 (Monday)", () => {
    expect(brStateHolidays("ES", 2025).map((h) => h.date)).toEqual(["2025-04-28"]);
    expect(brStateHolidays("ES", 2026).map((h) => h.date)).toEqual(["2026-04-13"]);
  });

  it("moves SC's Aug 11 to the following Sunday (same day when it is a Sunday)", () => {
    expect(brStateHolidays("SC", 2026)[0]?.date).toBe("2026-08-16"); // Tue → Sun
    expect(brStateHolidays("SC", 2030)[0]?.date).toBe("2030-08-11"); // already Sunday
  });

  it("emits GO's servant-only holidays as optional", () => {
    const go = brStateHolidays("GO", 2027);
    expect(go.map((h) => h.date)).toEqual(["2027-02-09", "2027-07-26", "2027-10-24", "2027-10-28"]);
    expect(go.every((h) => h.observance === "optional")).toBe(true);
    expect(go.every((h) => h.audience === "servants")).toBe(true);
  });

  it("adds the 2026-12-14 audit findings (AC Dia do Católico, AL Dia do Evangélico)", () => {
    expect(brStateHolidays("AC", 2027).some((h) => h.date === "2027-01-20")).toBe(true);
    expect(brStateHolidays("AL", 2027).some((h) => h.date === "2027-11-30")).toBe(true);
  });

  it("emits SE, RO and DF servants-only days from their statutes", () => {
    const servants = (uf: string) =>
      brStateHolidays(uf, 2026)
        .filter((h) => h.audience === "servants")
        .map((h) => h.date);
    expect(servants("SE")).toEqual(["2026-10-24", "2026-10-28"]);
    expect(servants("RO")).toEqual(["2026-10-28"]);
    expect(servants("DF")).toEqual(["2026-10-28"]);
    // Statutes that only "commemorate" 28/10 add nothing.
    for (const uf of ["RJ", "SP", "ES", "MG", "BA", "RS"]) expect(servants(uf)).toEqual([]);
  });

  it("returns [] for MT; PR's 19/12 is optional (not a civil holiday)", () => {
    expect(brStateHolidays("MT", 2026)).toEqual([]);
    expect(brStateHolidays("PR", 2026)).toMatchObject([{ date: "2026-12-19", observance: "optional", audience: "servants" }]);
  });

  it("returns [] for an unknown UF", () => {
    expect(brStateHolidays("ZZ", 2026)).toEqual([]);
  });
});

describe("brProviderFor", () => {
  it("merges national (computed) with state (computed) holidays", () => {
    const hs = brProviderFor("RJ").holidays(2027, 2027);
    expect(hs.some((h) => h.date === "2027-12-25" && h.level === "national")).toBe(true);
    expect(hs.some((h) => h.date === "2027-04-23" && h.level === "regional")).toBe(true);
  });
});
