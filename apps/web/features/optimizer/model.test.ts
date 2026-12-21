import { describe, expect, it } from "vitest";
import { loadHolidays } from "./model";

const fac = async (servant?: "statutory" | "celetista") =>
  (await loadHolidays("GO", null, "2027-01-01", "2027-12-31", servant)).facultative;

describe("loadHolidays — servants-only days", () => {
  it("hides them outside the servant regime", async () => {
    const f = await fac();
    expect(f.some((h) => h.audience === "servants")).toBe(false);
    expect(f.find((h) => h.date === "2027-02-09")?.name).toBe("Carnaval");
  });

  it("statutory: the state's servants-only day replaces the national one", async () => {
    const f = await fac("statutory");
    const carnaval = f.filter((h) => h.date === "2027-02-09");
    expect(carnaval).toHaveLength(1);
    expect(carnaval[0]!.audience).toBe("servants");
    expect(f.filter((h) => h.date === "2027-10-28")).toHaveLength(1);
  });

  it("celetista: the general national facultativo wins on the same date", async () => {
    const f = await fac("celetista");
    const carnaval = f.filter((h) => h.date === "2027-02-09");
    expect(carnaval).toHaveLength(1);
    expect(carnaval[0]!.audience).toBeUndefined();
    expect(f.some((h) => h.date === "2027-07-26" && h.audience === "servants")).toBe(true);
  });
});
