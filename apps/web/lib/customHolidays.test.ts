import { describe, expect, it } from "vitest";
import {
  cleanName,
  decodeCustom,
  encodeCustom,
  expandCustom,
  mergeCustom,
  sanitizeCustom,
  type CustomHoliday,
} from "./customHolidays";

const once: CustomHoliday = { date: "2027-06-12", name: "Folga da empresa", yearly: false };
const yearly: CustomHoliday = { date: "2027-03-12", name: "Aniversário da cidade", yearly: true };

describe("customHolidays", () => {
  it("expands one-off and yearly holidays inside the window", () => {
    const hs = expandCustom([once, yearly], "2027-01-01", "2028-12-31");
    expect(hs.map((h) => h.date)).toEqual(["2027-03-12", "2027-06-12", "2028-03-12"]);
    expect(hs.every((h) => h.level === "custom")).toBe(true);
  });

  it("skips Feb 29 in non-leap years", () => {
    const leap: CustomHoliday = { date: "2028-02-29", name: "Bissexto", yearly: true };
    expect(expandCustom([leap], "2027-01-01", "2029-12-31").map((h) => h.date)).toEqual([
      "2028-02-29",
    ]);
  });

  it("round-trips through the share-link form", () => {
    expect(decodeCustom(encodeCustom([once, yearly]))).toEqual([once, yearly]);
  });

  it("drops malformed entries and separators in names", () => {
    expect(decodeCustom("2027-02-30~X|nope|2027-01-01~")).toEqual([]);
    expect(cleanName("  a|b~c\n d ")).toBe("a b c d");
    expect(sanitizeCustom([{ date: "2027-01-05", name: 3 }, null, "x"])).toEqual([]);
  });

  it("dedupes on merge", () => {
    expect(mergeCustom([once], [once, yearly])).toEqual([once, yearly]);
  });
});
