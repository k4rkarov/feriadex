import { describe, expect, it } from "vitest";
import { brDate, maskBrDate, parseBrDate } from "./brDate";

describe("brDate", () => {
  it("formats ISO as DD/MM/YYYY", () => {
    expect(brDate("2026-12-10")).toBe("10/12/2026");
  });

  it("parses valid BR dates", () => {
    expect(parseBrDate("10/12/2026")).toBe("2026-12-10");
    expect(parseBrDate("29/02/2028")).toBe("2028-02-29");
  });

  it("rejects incomplete or impossible dates", () => {
    expect(parseBrDate("10/12/20")).toBeNull();
    expect(parseBrDate("31/02/2027")).toBeNull();
    expect(parseBrDate("29/02/2027")).toBeNull();
    expect(parseBrDate("00/01/2027")).toBeNull();
  });

  it("masks typed digits", () => {
    expect(maskBrDate("1")).toBe("1");
    expect(maskBrDate("101")).toBe("10/1");
    expect(maskBrDate("10122026")).toBe("10/12/2026");
    expect(maskBrDate("10/12/2026999")).toBe("10/12/2026");
  });
});
