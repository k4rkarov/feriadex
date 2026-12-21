import { describe, expect, it } from "vitest";
import { createCalendar, DEFAULT_WORKING_WEEK } from "../src/calendar/calendar";
import { optimizeSingleBlock, workingSpan } from "../src/bridge/optimize";
import { describeWindow } from "../src/bridge/describe";

describe("optimizeSingleBlock", () => {
  const cal = createCalendar(DEFAULT_WORKING_WEEK, []);

  it("ranks a Monday/Friday single day above mid-week (weekend bridge)", () => {
    // Search Mon..Fri of the first week of 2024, 1-day blocks.
    const windows = optimizeSingleBlock(cal, {
      lengthDays: 1,
      from: "2024-01-01", // Monday
      to: "2024-01-05", // Friday
      limit: Infinity,
    });
    expect(windows).toHaveLength(5);
    // Monday: weekend before -> total 3, efficiency 3. Wins on tiebreak (earlier).
    expect(windows[0]?.startDate).toBe("2024-01-01");
    expect(windows[0]?.efficiency).toBe(3);
    // Friday: weekend after -> total 3, efficiency 3. Second.
    expect(windows[1]?.startDate).toBe("2024-01-05");
    expect(windows[1]?.efficiency).toBe(3);
    // Mid-week day: efficiency 1.
    expect(windows.at(-1)?.efficiency).toBe(1);
  });

  it("returns results sorted by descending efficiency", () => {
    const windows = optimizeSingleBlock(cal, {
      lengthDays: 3,
      from: "2024-01-01",
      to: "2024-01-31",
      limit: 5,
    });
    for (let i = 1; i < windows.length; i++) {
      expect(windows[i - 1]!.efficiency).toBeGreaterThanOrEqual(
        windows[i]!.efficiency,
      );
    }
  });

  it("respects the limit", () => {
    const windows = optimizeSingleBlock(cal, {
      lengthDays: 2,
      from: "2024-01-01",
      to: "2024-01-31",
      limit: 3,
    });
    expect(windows).toHaveLength(3);
  });
});

describe("optimizeSingleBlock — working-day unit (dias úteis)", () => {
  // 2024-01-01 Mon; holiday on Wed 2024-01-10.
  const cal = createCalendar(DEFAULT_WORKING_WEEK, [{ date: "2024-01-10", name: "X" }]);

  it("spans the rest days inside the block", () => {
    // 10 working days from Mon 01/01, skipping 2 weekends + the holiday.
    expect(workingSpan(cal, "2024-01-01", 10, "2024-12-31")).toBe(15);
    expect(workingSpan(cal, "2024-01-01", 10, "2024-01-10")).toBeNull();
  });

  it("starts only on working days and flags the windows", () => {
    const ws = optimizeSingleBlock(cal, {
      lengthDays: 5,
      unit: "working",
      from: "2024-01-01",
      to: "2024-01-31",
      limit: Infinity,
    });
    expect(ws.every((w) => w.workingDaysOnly && cal.isWorkingDay(w.startDate))).toBe(true);
    expect(ws.every((w) => w.workingDaysSpent === 5)).toBe(true);
    const mon = ws.find((w) => w.startDate === "2024-01-08")!;
    // Mon 08 → Mon 15 (holiday Wed 10 + weekend inside), weekend before.
    expect(mon.endDate).toBe("2024-01-15");
    expect(mon.totalRestDays).toBe(8 + 2);
  });

  it("colors rest days inside a working-day block as free", () => {
    const [w] = optimizeSingleBlock(cal, {
      lengthDays: 5,
      unit: "working",
      from: "2024-01-08",
      to: "2024-01-08",
      limit: Infinity,
    });
    expect(w).toBeUndefined(); // block can't end by `to`
    const [w2] = optimizeSingleBlock(cal, {
      lengthDays: 5,
      unit: "working",
      from: "2024-01-08",
      to: "2024-01-31",
      limit: 1,
    });
    const kinds = new Map(describeWindow(cal, w2!).map((m) => [m.date, m.kind]));
    expect(kinds.get("2024-01-10")).toBe("extra-holiday");
    expect(kinds.get("2024-01-13")).toBe("extra");
  });
});
