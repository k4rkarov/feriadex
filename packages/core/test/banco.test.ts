import { describe, expect, it } from "vitest";
import { createCalendar, DEFAULT_WORKING_WEEK } from "../src/calendar/calendar";
import { ruleAllows, type DateRule } from "../src/calendar/date-rule";
import { evaluateWindow } from "../src/bridge/evaluate";
import { describeWindow } from "../src/bridge/describe";
import { attachExtraDays, extraDaysBlocks } from "../src/bridge/banco";
import { chooseExtraPlan, rankExtraPlans } from "../src/split/extra-plan";
import { solveSplit } from "../src/split/solve";

// Mon–Fri, no holidays. 2027-02-01 is a Monday.
const cal = createCalendar(DEFAULT_WORKING_WEEK, []);
const any = () => true;

describe("ruleAllows", () => {
  it("handles every rule kind", () => {
    const month: DateRule = { kind: "month", month: 2 };
    expect(ruleAllows(month, "2027-02-14")).toBe(true);
    expect(ruleAllows(month, "2028-02-29")).toBe(true);
    expect(ruleAllows(month, "2027-03-01")).toBe(false);
    const range: DateRule = { kind: "range", from: "2027-02-10", to: "2027-02-12" };
    expect(ruleAllows(range, "2027-02-10")).toBe(true);
    expect(ruleAllows(range, "2027-02-12")).toBe(true);
    expect(ruleAllows(range, "2027-02-13")).toBe(false);
    const dates: DateRule = { kind: "dates", dates: ["2027-02-15"] };
    expect(ruleAllows(dates, "2027-02-15")).toBe(true);
    expect(ruleAllows(dates, "2027-02-16")).toBe(false);
    expect(ruleAllows({ kind: "any" }, "1999-01-01")).toBe(true);
  });
});

describe("attachExtraDays", () => {
  // Mon 2027-02-08 .. Fri 2027-02-12, rest span Sat 02-06 .. Sun 02-14 (9 days).
  const w = evaluateWindow(cal, "2027-02-08", 5);

  it("attaches one day and gains the rest it unlocks", () => {
    expect(w.totalRestDays).toBe(9);
    const a = attachExtraDays(cal, w, { days: 1, allowed: any })!;
    // Fri 02-05 or Mon 02-15: either adds just that day (no rest beyond).
    expect(a.totalRestDays).toBe(10);
    expect(a.startDate).toBe("2027-02-08"); // vacation block untouched
    expect(a.endDate).toBe("2027-02-12");
    expect(a.extraDates).toEqual(["2027-02-15"]); // tie → after the block
    expect(a.workingDaysSpent).toBe(5);
  });

  it("bridges to the next weekend when enough days are given", () => {
    // 5 days after: Mon 15 .. Fri 19, then Sat/Sun 20–21 come free.
    const a = attachExtraDays(cal, w, { days: 5, allowed: any })!;
    expect(a.totalRestDays).toBe(9 + 5 + 2);
  });

  it("respects the date rule and picks the side that fits", () => {
    const onlyBefore = (d: string) => d < "2027-02-08";
    const a = attachExtraDays(cal, w, { days: 1, allowed: onlyBefore })!;
    expect(a.extraDates).toEqual(["2027-02-05"]);
    expect(a.leadingFree).toBe(w.leadingFree + 1);
  });

  it("returns null when the days cannot be placed", () => {
    const none = attachExtraDays(cal, w, { days: 1, allowed: () => false });
    expect(none).toBeNull();
  });

  it("marks the extra days in describeWindow", () => {
    const a = attachExtraDays(cal, w, { days: 1, allowed: any })!;
    const kinds = new Map(describeWindow(cal, a).map((m) => [m.date, m.kind]));
    expect(kinds.get("2027-02-15")).toBe("extra-day");
    expect(kinds.get("2027-02-08")).toBe("vacation");
    expect(kinds.get("2027-02-06")).toBe("extra");
  });
});

describe("extraDaysBlocks", () => {
  it("spends only working days and skips rest days inside the block", () => {
    const blocks = extraDaysBlocks(cal, { days: 2, allowed: any }, "2027-02-05", "2027-02-08");
    // Fri 02-05 + Mon 02-08 (weekend between free) → rest Fri..Mon = 4 days.
    expect(blocks).toHaveLength(1);
    const b = blocks[0]!;
    expect(b.extraDates).toEqual(["2027-02-05", "2027-02-08"]);
    expect(b.workingDaysSpent).toBe(2);
    expect(b.totalRestDays).toBe(4);
    const kinds = describeWindow(cal, b).map((m) => m.kind);
    expect(kinds).toEqual(["extra-day", "extra", "extra", "extra-day"]);
  });

  it("only starts on allowed days inside the window", () => {
    const feb = (d: string) => ruleAllows({ kind: "month", month: 2 }, d);
    const blocks = extraDaysBlocks(cal, { days: 1, allowed: feb }, "2027-01-25", "2027-03-05");
    expect(blocks.every((b) => b.startDate.slice(5, 7) === "02")).toBe(true);
    expect(blocks).toHaveLength(20); // Feb 2027 has 20 weekdays
  });
});

describe("rankExtraPlans / chooseExtraPlan", () => {
  const p1 = [evaluateWindow(cal, "2027-02-08", 5)];
  const p2 = [evaluateWindow(cal, "2027-05-03", 14)];
  const extra = { days: 1, allowed: any };
  const attached = [p1, p2].map((l) => l.map((w) => attachExtraDays(cal, w, extra)!));
  const separate = extraDaysBlocks(cal, extra, "2027-01-01", "2027-12-31").sort(
    (a, b) => b.totalRestDays - a.totalRestDays,
  );
  const plans = rankExtraPlans([p1, p2], attached, separate);

  it("ranks by total rest (a lone Friday earns its weekend)", () => {
    expect(plans.map((p) => p.target)).toEqual(["separate", 0, 1]);
    expect(plans[0]!.assignment.total).toBe(9 + 16 + 3);
    expect(plans[1]!.assignment.total).toBe(9 + 16 + 1);
    expect(plans[0]!.assignment.picks).toHaveLength(3);
  });

  it("prefers attaching when asked, else the best total", () => {
    expect(chooseExtraPlan(plans, true)!.target).toBe(0);
    expect(chooseExtraPlan(plans, false)!.target).toBe("separate");
    const onlySeparate = rankExtraPlans([p1, p2], null, separate);
    expect(chooseExtraPlan(onlySeparate, true)!.target).toBe("separate");
    expect(chooseExtraPlan([], true)).toBeUndefined();
  });
});

describe("solveSplit with extra days", () => {
  it("places the extra days and reports where", () => {
    const plan = solveSplit(cal, { totalDays: 20, parts: [15, 5] }, "2027-01-04", "2027-12-31", {
      extra: {
        days: 1,
        allowed: (d) => d.slice(5, 7) === "02",
        attach: true,
        separate: true,
        preferAttach: true,
      },
    });
    expect(typeof plan.extraTarget).toBe("number");
    expect(plan.blocks).toHaveLength(2);
    const withExtra = plan.blocks.filter((b) => b.extraDates?.length);
    expect(withExtra).toHaveLength(1);
    expect(withExtra[0]!.extraDates![0]!.slice(5, 7)).toBe("02");
  });

  it("can be limited to attaching only", () => {
    const plan = solveSplit(cal, { totalDays: 20, parts: [15, 5] }, "2027-01-04", "2027-12-31", {
      extra: { days: 1, allowed: any, attach: true, separate: false },
    });
    expect(plan.blocks).toHaveLength(2);
    expect(typeof plan.extraTarget).toBe("number");
  });
});
