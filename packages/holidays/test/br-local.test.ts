import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Holiday } from "@feriadex/core";
import { brCities } from "../src/br/cities";
import { readdirSync } from "node:fs";
import { brMunicipalHolidays } from "../src/br/municipal";
import { brNationalHolidays } from "../src/br/national";
import { brStateHolidays } from "../src/br/estadual";
import { BR_STATES } from "../src/br/states";
import { holidayConfidence } from "../src/br/confidence";
import { countHolidays, holidayLists } from "../src/br/counts";

// The loaders fetch a static JSON asset (no manifest/basePath in tests, and
// no network in unit tests) — stub global fetch to read the same on-disk
// files the generator writes, so behavior matches production exactly.
const DATA_DIR = join(import.meta.dirname, "..", "src", "br", "data");

beforeAll(() => {
  vi.stubGlobal("fetch", async (url: string) => {
    const name = url.split("/").pop()!;
    if (name === "manifest.json") {
      return { ok: false, json: async () => ({}) };
    }
    try {
      const raw = readFileSync(join(DATA_DIR, name), "utf8");
      return { ok: true, json: async () => JSON.parse(raw) };
    } catch {
      return { ok: false, json: async () => ({}) };
    }
  });
});

describe("brCities", () => {
  it("loads the IBGE city list for a UF", async () => {
    const rj = await brCities("RJ");
    expect(rj.length).toBe(92);
    expect(rj.some((c) => c.name === "Rio de Janeiro" && c.ibge === 3304557)).toBe(true);
  });

  it("returns [] for an unknown UF", async () => {
    expect(await brCities("ZZ")).toEqual([]);
  });
});

describe("brMunicipalHolidays", () => {
  it("loads Rio's municipal holidays for 2026 by IBGE code", async () => {
    const hs = await brMunicipalHolidays("RJ", 3304557, 2026, 2026);
    expect(hs.every((h) => h.level === "municipal")).toBe(true);
    expect(hs.some((h) => h.name.includes("São Sebastião"))).toBe(true);
    expect(hs.every((h) => h.date.startsWith("2026"))).toBe(true);
  });

  it("returns [] for a city without data", async () => {
    expect(await brMunicipalHolidays("RJ", 1, 2026, 2026)).toEqual([]);
  });
});

describe("countHolidays", () => {
  it("counts per level with precedence (no double-count)", () => {
    const national: Holiday[] = [
      { date: "2026-01-01", name: "Confraternização Universal", level: "national" },
    ];
    const regional: Holiday[] = [
      { date: "2026-07-09", name: "Revolução Constitucionalista", level: "regional" },
    ];
    // One date shared with national (must be dropped by precedence), one unique.
    const municipal: Holiday[] = [
      { date: "2026-01-01", name: "Feriado Municipal", level: "municipal" },
      { date: "2026-01-25", name: "Aniversário de São Paulo", level: "municipal" },
    ];
    const facultative: Holiday[] = [];

    const c = countHolidays(national, regional, municipal, facultative);
    expect(c.national).toBe(1);
    expect(c.regional).toBe(1);
    // The shared 2026-01-01 is claimed by national -> municipal keeps only its unique date.
    expect(c.municipal).toBe(1);
  });
});

describe("legal basis lives in description", () => {
  const LAW_IN_NAME = /\b(Leis?|Decreto)\s+(n[ºo°.]|\d)/;

  it("no national, state or municipal holiday name cites a law", () => {
    const names: string[] = [
      ...brNationalHolidays(2026).map((h) => h.name),
      ...BR_STATES.flatMap((st) => brStateHolidays(st.uf, 2026).map((h) => h.name)),
    ];
    for (const f of readdirSync(DATA_DIR).filter((x) => x.endsWith(".json"))) {
      const data = JSON.parse(readFileSync(join(DATA_DIR, f), "utf8"));
      for (const city of Object.values<{ holidays: { name: string }[] }>(data)) {
        names.push(...city.holidays.map((h) => h.name));
      }
    }
    expect(names.filter((n) => LAW_IN_NAME.test(n))).toEqual([]);
  });

  it("carries the municipal law as description", async () => {
    const recife = await brMunicipalHolidays("PE", 2611606, 2027, 2027);
    expect(recife.find((h) => h.date === "2027-07-16")).toMatchObject({
      name: "Dia da Padroeira Nossa Senhora do Carmo",
      description: "Lei nº 9.777/1967",
    });
    const sp = await brMunicipalHolidays("SP", 3550308, 2027, 2027);
    expect(sp.find((h) => h.date === "2027-01-25")?.description).toBe("Lei nº 14.485/2007");
  });
});

describe("holidayConfidence", () => {
  it("grades by cited law, name, or generic placeholder", () => {
    const d = "2027-01-01";
    expect(holidayConfidence({ date: d, name: "São João", description: "Lei nº 9.777/1967" })).toBe("verified");
    expect(holidayConfidence({ date: d, name: "Santo Amaro", description: "Consta na relação do TJRJ" })).toBe("community");
    expect(holidayConfidence({ date: d, name: "Padroeiro" })).toBe("community");
    expect(holidayConfidence({ date: d, name: "X", description: "Deliberação nº 437/1969" })).toBe("verified");
    expect(holidayConfidence({ date: d, name: "X", description: "Resolução nº 820/1967" })).toBe("verified");
    expect(holidayConfidence({ date: d, name: "X", description: "Consta na relação de feriados do TJRJ; lei não identificada" })).toBe("community");
    expect(holidayConfidence({ date: d, name: "Feriado Municipal" })).toBe("unknown");
  });
});

describe("Easter-relative municipal holidays", () => {
  it("lands SP's Corpus Christi and Sexta-feira Santa on the right day each year", async () => {
    const sp = await brMunicipalHolidays("SP", 3550308, 2027, 2028);
    const corpus = sp.filter((h) => h.name === "Corpus Christi").map((h) => h.date);
    expect(corpus).toEqual(["2027-05-27", "2028-06-15"]); // Easter 2027-03-28, 2028-04-16
    const friday = sp.filter((h) => h.name === "Sexta-feira Santa").map((h) => h.date);
    expect(friday).toEqual(["2027-03-26", "2028-04-14"]);
    expect(sp.find((h) => h.name === "Corpus Christi")?.description).toBe("Lei nº 14.485/2007");
  });

  it("keeps Corpus Christi as municipal over the national facultativo", async () => {
    const sp = await brMunicipalHolidays("SP", 3550308, 2027, 2027);
    const facultative: Holiday[] = [{ date: "2027-05-27", name: "Corpus Christi", level: "national" }];
    const l = holidayLists([], [], sp, facultative);
    expect(l.municipal.some((h) => h.date === "2027-05-27")).toBe(true);
    expect(l.facultative).toEqual([]);
  });
});

describe("weekday-rule municipal holidays (nth weekday, last weekday, + offset)", () => {
  const dateOf = async (uf: string, ibge: number, name: string, year = 2027) =>
    (await brMunicipalHolidays(uf, ibge, year, year)).find((h) => h.name === name)?.date;

  it("computes them per year", async () => {
    // 2ª segunda-feira de janeiro.
    expect(await dateOf("PE", 2605905, "Dia da Padroeira Nossa Senhora da Penha")).toBe("2027-01-11");
    expect(await dateOf("PE", 2605905, "Dia da Padroeira Nossa Senhora da Penha", 2028)).toBe("2028-01-10");
    // Segunda-feira seguinte ao 3º domingo de novembro.
    expect(await dateOf("PE", 2605202, "Dia da Padroeira Nossa Senhora de Escada")).toBe("2027-11-22");
    // 1ª segunda após o último fim de semana de novembro (may fall in December).
    expect(await dateOf("PE", 2613800, "Dia da ressaca da Festa da Banana")).toBe("2027-11-29");
    expect(await dateOf("PE", 2613800, "Dia da ressaca da Festa da Banana", 2026)).toBe("2026-11-30");
    // Última sexta-feira de setembro.
    expect(await dateOf("RJ", 3304102, "Dia do Evangélico")).toBe("2027-09-24");
    expect(await dateOf("RJ", 3304102, "Dia do Evangélico", 2026)).toBe("2026-09-25");
  });
});
