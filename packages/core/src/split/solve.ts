import type { Calendar } from "../calendar/calendar";
import { compareDate, type ISODate } from "../calendar/date";
import type { VacationWindow } from "../types";
import { optimizeSingleBlock } from "../bridge/optimize";
import { bestAssignment } from "../bridge/overlap";
import { attachExtraDays, extraDaysBlocks, type ExtraDays } from "../bridge/banco";
import { chooseExtraPlan, rankExtraPlans, type ExtraTarget } from "./extra-plan";
import type { SplitConstraints, SplitScheme } from "./scheme";
import { partitionsInto } from "./partitions";

export interface SolveOptions {
  /** Legality/eligibility gate for each block's start date (e.g. CLT §3). */
  allowStart?: (startDate: ISODate, cal: Calendar) => boolean;
  /**
   * Optional cache (block length → its rest-ranked candidates) shared across
   * multiple `solveSplit` calls over the same `[from, to]`/calendar — lets a
   * caller comparing many partitions (e.g. `bestSplit`, or ranking scheme
   * presets) avoid recomputing `optimizeSingleBlock` for a length that
   * recurs across partitions (very common — e.g. "5" appears in almost
   * every CLT partition of 30 days). Callers own the Map's lifetime, and must
   * not share one Map across different `unit`s (keys are lengths only).
   */
  candidateCache?: Map<number, VacationWindow[]>;
  /**
   * Extra non-vacation days off (banco de horas…) to place alongside the
   * blocks: attached to one block (`attach`) and/or as a block of their own
   * (`separate`); the best feasible option wins. Not subject to `allowStart`.
   */
  extra?: ExtraPlacement;
  /** Like `candidateCache`, for the extra-day candidates (same extra config). */
  extraCache?: ExtraCache;
  /** Block lengths are working days (dias úteis); see `OptimizeOptions.unit`. */
  unit?: "calendar" | "working";
}

export interface ExtraPlacement extends ExtraDays {
  attach: boolean;
  separate: boolean;
  /** Use an attached placement whenever one fits (see `chooseExtraPlan`). */
  preferAttach?: boolean;
}

export interface ExtraCache {
  /** Block length → its windows with the extra days attached, by rest. */
  attached: Map<number, VacationWindow[]>;
  separate?: VacationWindow[];
}

export interface SplitPlan {
  scheme: SplitScheme;
  /** One placed window per block, sorted by start date. */
  blocks: VacationWindow[];
  totalRestDays: number;
  totalWorkingDaysSpent: number;
  /** Where the extra days went, when `SolveOptions.extra` was given. */
  extraTarget?: ExtraTarget;
}

/** Every candidate window for one block length, ranked by total rest (best first). */
function candidatesByRest(
  cal: Calendar,
  lengthDays: number,
  from: ISODate,
  to: ISODate,
  allowStart: SolveOptions["allowStart"],
  unit?: SolveOptions["unit"],
): VacationWindow[] {
  return optimizeSingleBlock(cal, { lengthDays, from, to, limit: Infinity, allowStart, unit }).sort(
    (a, b) => b.totalRestDays - a.totalRestDays || compareDate(a.startDate, b.startDate),
  );
}

/**
 * Cap on candidates considered per block, adaptive to block count so the
 * cross-block search (`bestAssignment`'s DFS, cost ~cap^blockCount before
 * pruning) stays fast even at PJ's max period count. In virtually every real
 * scenario the optimal combination sits within this many top-ranked
 * candidates per block; `solveSplit` still falls back to the full,
 * uncapped candidate lists if the capped search can't find ANY non-
 * overlapping placement, so the cap can only cost optimality in a
 * vanishingly rare edge case, never feasibility.
 */
function candidateCap(blockCount: number): number {
  return Math.max(8, Math.floor(60 / blockCount));
}

/**
 * Place every block of a split scheme into its best non-overlapping windows
 * within `[from, to]`, maximizing total rest across the whole set — a true
 * combinatorial search (`bestAssignment`, shared with the calendar's
 * per-period placement, BACKLOG G-A3), not a greedy largest-block-first
 * placement. See BACKLOG C5.
 */
export function solveSplit(
  cal: Calendar,
  scheme: SplitScheme,
  from: ISODate,
  to: ISODate,
  opts: SolveOptions = {},
): SplitPlan {
  const parts = scheme.parts;
  const cache = opts.candidateCache;
  const perBlock = parts.map((len) => {
    let list = cache?.get(len);
    if (!list) {
      list = candidatesByRest(cal, len, from, to, opts.allowStart, opts.unit);
      cache?.set(len, list);
    }
    return list;
  });
  const cap = candidateCap(parts.length);

  if (opts.extra && opts.extra.days > 0) {
    return solveWithExtra(cal, scheme, perBlock, from, to, opts.extra, opts.extraCache);
  }

  let assignment = bestAssignment(perBlock.map((c) => c.slice(0, cap)));
  if (!assignment) {
    // The top-`cap` candidates per block all mutually collide — rare, but
    // fall back to the full lists so a real placement is never missed.
    assignment = bestAssignment(perBlock);
  }
  if (!assignment) {
    throw new Error(
      `no non-overlapping placement for parts [${parts.join(",")}] in [${from}, ${to}]`,
    );
  }

  const blocks = assignment.picks
    .map((idx, i) => perBlock[i]![idx]!)
    .sort((a, b) => compareDate(a.startDate, b.startDate));

  return {
    scheme,
    blocks,
    totalRestDays: assignment.total,
    totalWorkingDaysSpent: blocks.reduce((s, b) => s + b.workingDaysSpent, 0),
  };
}

const byRest = (a: VacationWindow, b: VacationWindow) =>
  b.totalRestDays - a.totalRestDays || compareDate(a.startDate, b.startDate);

/** `solveSplit` with extra days: rank every placement, keep the best. */
function solveWithExtra(
  cal: Calendar,
  scheme: SplitScheme,
  perBlock: VacationWindow[][],
  from: ISODate,
  to: ISODate,
  extra: ExtraPlacement,
  cache: ExtraCache = { attached: new Map() },
): SplitPlan {
  const parts = scheme.parts;
  const attached = extra.attach
    ? parts.map((len, i) => {
        let list = cache.attached.get(len);
        if (!list) {
          list = perBlock[i]!
            .map((w) => attachExtraDays(cal, w, extra))
            .filter((w): w is VacationWindow => w !== null)
            .sort(byRest);
          cache.attached.set(len, list);
        }
        return list;
      })
    : null;
  let separate: VacationWindow[] | null = null;
  if (extra.separate) {
    cache.separate ??= extraDaysBlocks(cal, extra, from, to).sort(byRest);
    separate = cache.separate;
  }

  const best = chooseExtraPlan(
    rankExtraPlans(perBlock, attached, separate, candidateCap(parts.length + (separate ? 1 : 0))),
    extra.preferAttach ?? false,
  );
  if (!best) {
    throw new Error(
      `no placement for parts [${parts.join(",")}] + ${extra.days} extra day(s) in [${from}, ${to}]`,
    );
  }
  const { target, assignment } = best;
  const lists =
    target === "separate"
      ? [...perBlock, separate!]
      : perBlock.map((l, j) => (j === target ? attached![j]! : l));
  const blocks = assignment.picks
    .map((idx, i) => lists[i]![idx]!)
    .sort((a, b) => compareDate(a.startDate, b.startDate));
  return {
    scheme,
    blocks,
    totalRestDays: assignment.total,
    totalWorkingDaysSpent:
      blocks.reduce((s, b) => s + b.workingDaysSpent, 0) +
      (target === "separate" ? 0 : extra.days),
    extraTarget: target,
  };
}

/**
 * Find the best way to split `totalDays` into exactly `periods` blocks under a
 * policy: enumerate every valid partition (one block ≥ minMain, all ≥ minOther),
 * place each with `solveSplit`, and return the plan with the most total rest.
 * Returns null when no valid partition fits the window.
 */
export function bestSplit(
  cal: Calendar,
  totalDays: number,
  periods: number,
  from: ISODate,
  to: ISODate,
  constraints: SplitConstraints,
  opts: SolveOptions = {},
): SplitPlan | null {
  const partitions = partitionsInto(
    totalDays,
    periods,
    constraints.minOtherBlockDays,
  ).filter((p) => Math.max(...p) >= constraints.minMainBlockDays);

  // Shared across every partition tried: block lengths repeat heavily
  // between partitions (e.g. "5" in nearly every 30-day/3-period CLT split).
  const candidateCache = opts.candidateCache ?? new Map<number, VacationWindow[]>();

  let best: SplitPlan | null = null;
  for (const parts of partitions) {
    try {
      const plan = solveSplit(cal, { totalDays, parts }, from, to, { ...opts, candidateCache });
      if (!best || plan.totalRestDays > best.totalRestDays) best = plan;
    } catch {
      // partition can't fit before the deadline — skip it
    }
  }
  return best;
}
