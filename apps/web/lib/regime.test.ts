import { describe, expect, it } from "vitest";
import { CLT, MAGISTRATURA_MP, SERVIDOR, SERVIDOR_DOCENTE } from "@feriadex/policies";
import { LAW_OF, POLICY_OF, entitlementFor, entitlementIdFor, groupOf } from "./regime";

describe("regime", () => {
  it("a celetista servant follows the CLT and its law", () => {
    expect(POLICY_OF.fpc).toBe(CLT);
    expect(LAW_OF.fpc).toEqual(LAW_OF.clt);
    expect(groupOf("fpc")).toBe("fp");
  });

  it("servant menu carries each category's rules", () => {
    expect(entitlementFor("fp", "30")?.policy).toBe(SERVIDOR);
    expect(entitlementFor("fp", "doc")?.policy).toBe(SERVIDOR_DOCENTE);
    expect(entitlementFor("fp", "mag")?.policy).toBe(MAGISTRATURA_MP);
    // Unknown id (e.g. CLT's "20") falls back to the first option.
    expect(entitlementFor("fp", "20")?.days).toBe(30);
    expect(entitlementFor("pj", "30")).toBeUndefined();
  });

  it("maps restored day counts to menu ids", () => {
    expect(entitlementIdFor("fp", 45)).toBe("doc");
    expect(entitlementIdFor("fp", 60)).toBe("mag");
    expect(entitlementIdFor("clt", 20)).toBe("20");
    expect(entitlementIdFor("fp", 20)).toBe("other");
    expect(entitlementIdFor("fp", 45, "other")).toBe("other");
  });
});
