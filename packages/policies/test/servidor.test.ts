import { validateScheme } from "@feriadex/core";
import { describe, expect, it } from "vitest";
import {
  MAGISTRATURA_MP,
  SERVIDOR,
  SERVIDOR_DOCENTE,
  SERVIDOR_RAIOS_X,
  SERVIDOR_MG,
} from "../src/packs/br/servidor";
import { CLT } from "../src/packs/br/clt";

describe("Servidor (Lei 8.112/1990) policy", () => {
  it("allows up to 3 periods with no minimum block size", () => {
    const scheme = { totalDays: 30, parts: [20, 8, 2] };
    expect(validateScheme(scheme, CLT).valid).toBe(false);
    expect(validateScheme(scheme, SERVIDOR).valid).toBe(true);
  });

  it("rejects a 4th period", () => {
    expect(validateScheme({ totalDays: 30, parts: [10, 10, 5, 5] }, SERVIDOR).valid).toBe(false);
  });

  it("has no sell-back and no start-day restriction", () => {
    expect(SERVIDOR.allowSellBack).toBe(false);
    expect(SERVIDOR.vacationStartAllowed).toBeUndefined();
  });

  it("has the 30-day yearly entitlement", () => {
    expect(SERVIDOR.annualDays).toBe(30);
  });

  it("suggests blocks of at least 5 days (not a legal floor)", () => {
    expect(SERVIDOR.suggestMinBlockDays).toBe(5);
    expect(SERVIDOR.minOtherBlockDays).toBe(1);
  });
});

describe("Servant categories", () => {
  it("federal teachers get 45 days in up to 3 periods", () => {
    expect(SERVIDOR_DOCENTE.annualDays).toBe(45);
    expect(validateScheme({ totalDays: 45, parts: [20, 20, 5] }, SERVIDOR_DOCENTE).valid).toBe(true);
  });

  it("judges/prosecutors get 60 days, whole or 30+30", () => {
    expect(validateScheme({ totalDays: 60, parts: [30, 30] }, MAGISTRATURA_MP).valid).toBe(true);
    expect(validateScheme({ totalDays: 60, parts: [60] }, MAGISTRATURA_MP).valid).toBe(true);
    expect(validateScheme({ totalDays: 60, parts: [40, 20] }, MAGISTRATURA_MP).valid).toBe(false);
    expect(validateScheme({ totalDays: 60, parts: [20, 20, 20] }, MAGISTRATURA_MP).valid).toBe(false);
  });

  it("presets are valid", () => {
    for (const p of [SERVIDOR, SERVIDOR_DOCENTE, MAGISTRATURA_MP, SERVIDOR_RAIOS_X, SERVIDOR_MG])
      for (const sc of p.presets) expect(validateScheme(sc, p).valid).toBe(true);
  });

  it("x-ray operators: two fixed 20-day blocks, one per semester", () => {
    expect(SERVIDOR_RAIOS_X.fixedParts).toEqual([20, 20]);
    expect(SERVIDOR_RAIOS_X.blockPerSlice).toBe(true);
    expect(validateScheme({ totalDays: 40, parts: [25, 15] }, SERVIDOR_RAIOS_X).valid).toBe(false);
    // No accumulation: one 40-day block is not allowed.
    expect(validateScheme({ totalDays: 40, parts: [40] }, SERVIDOR_RAIOS_X).valid).toBe(false);
    expect(validateScheme({ totalDays: 40, parts: [20, 20] }, SERVIDOR_RAIOS_X).valid).toBe(true);
  });

  it("MG servants: 25 working days, up to 2 periods of 10+", () => {
    expect(SERVIDOR_MG.countsWorkingDays).toBe(true);
    expect(validateScheme({ totalDays: 25, parts: [15, 10] }, SERVIDOR_MG).valid).toBe(true);
    expect(validateScheme({ totalDays: 25, parts: [17, 8] }, SERVIDOR_MG).valid).toBe(false);
  });
});
