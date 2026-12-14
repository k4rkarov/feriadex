import type { VacationWindow } from "../types";
import { bestAssignment, type Assignment } from "../bridge/overlap";

/**
 * How extra days may be placed: `attach` joins them to a period when they fit
 * and falls back to a block of their own; `separate` always uses their own.
 */
export type ExtraMode = "attach" | "separate";

/** Where the extra days go: attached to period `i`, or a block of their own. */
export type ExtraTarget = number | "separate";

export interface ExtraPlan {
  target: ExtraTarget;
  /**
   * Picks index the period lists as used for this target: period `target`
   * reads its attached list; for `"separate"` there is one more pick, last,
   * into the separate list.
   */
  assignment: Assignment;
}

/** Best assignment on the top `cap` options, falling back to the full lists. */
function assign(lists: VacationWindow[][], cap: number): Assignment | null {
  if (Number.isFinite(cap)) {
    const capped = bestAssignment(lists.map((l) => l.slice(0, cap)));
    if (capped) return capped;
  }
  return bestAssignment(lists);
}

/**
 * Rank every feasible placement of the extra days: attached to one of the
 * periods (its vacation windows swapped for the attached versions) or as a
 * separate block. Each is solved as a full conflict-free assignment, so the
 * totals are comparable. Pass `attached = null` / `separate = null` to rule a
 * kind out. Lists are expected ranked by rest when `cap` is finite.
 *
 * Returns the feasible plans, most total rest first (ties: attaching first,
 * to earlier periods first — fewer separate periods to request).
 */
export function rankExtraPlans(
  base: VacationWindow[][],
  attached: VacationWindow[][] | null,
  separate: VacationWindow[] | null,
  cap = Infinity,
): ExtraPlan[] {
  const plans: ExtraPlan[] = [];
  if (attached) {
    base.forEach((_, i) => {
      const lists = base.map((l, j) => (j === i ? attached[i]! : l));
      const assignment = assign(lists, cap);
      if (assignment) plans.push({ target: i, assignment });
    });
  }
  if (separate) {
    const assignment = assign([...base, separate], cap);
    if (assignment) plans.push({ target: "separate", assignment });
  }
  // Stable sort keeps the insertion order (attached by period, then separate).
  return plans.sort((a, b) => b.assignment.total - a.assignment.total);
}

/**
 * The plan to use: the best-resting one, or — with `preferAttach` — the best
 * attached plan when any fits, falling back to a separate block. Total rest
 * alone almost always favours a separate block (a lone Friday "earns" its
 * weekend), while people usually want the days added to a vacation stretch.
 */
export function chooseExtraPlan(
  plans: readonly ExtraPlan[],
  preferAttach: boolean,
): ExtraPlan | undefined {
  if (preferAttach) {
    const attached = plans.find((p) => p.target !== "separate");
    if (attached) return attached;
  }
  return plans[0];
}
