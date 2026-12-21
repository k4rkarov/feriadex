import {
  attachExtraDays,
  compareDate,
  createCalendar,
  extraDaysBlocks,
  optimizeSingleBlock,
  partitionsInto,
  rankExtraPlans,
  ruleAllows,
  solveSplit,
  type Calendar,
  type DateRule,
  type ExtraCache,
  type ExtraMode,
  type ExtraPlacement,
  type ExtraPlan,
  type ExtraTarget,
  type Holiday,
  type VacationWindow,
  type WorkingWeek,
} from "@feriadex/core";
import {
  brMunicipalHolidays,
  brNationalHolidays,
  brStateHolidays,
} from "@feriadex/holidays";
import type { LaborPolicy } from "@feriadex/policies";
import { asset } from "../../lib/asset";

/** Mon–Fri default working week (index 0 = Sunday). */
export const DEFAULT_WEEK: WorkingWeek = [
  false,
  true,
  true,
  true,
  true,
  true,
  false,
];

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const plusYearsISO = (iso: string, n: number): string => {
  const d = new Date(iso);
  d.setFullYear(d.getFullYear() + n);
  return d.toISOString().slice(0, 10);
};

export { brDate } from "../../lib/brDate";

export interface HolidaySets {
  national: Holiday[];
  regional: Holiday[];
  municipal: Holiday[];
  facultative: Holiday[];
  /** The user's own holidays ("Meus feriados"), expanded to dates. */
  custom: Holiday[];
}

/**
 * Split configuration emitted by the editor. `customParts` (PJ only) overrides
 * the auto split — when present, those exact block sizes are used; otherwise
 * the app finds the best split of `availableDays` into `periods` blocks.
 */
export interface SplitConfig {
  availableDays: number;
  periods: number;
  /** Split rules for the picked "Dias disponíveis" option (or the regime's). */
  policy: LaborPolicy;
  /** Picked "Dias disponíveis" menu id (null when typed freely, PJ). */
  entitlement: string | null;
  /** Explicit block sizes ("monte o seu"). Null → app generates schemes. */
  customParts: number[] | null;
  /** Banco de horas: extra (non-vacation) days off. */
  banco: number;
  /** How the banco days may be placed (attached to a period / separate). */
  bancoMode: BancoMode;
  /** Which dates the banco days may fall on (always within the search window). */
  bancoRule: DateRule;
}

/** See core `ExtraMode`. */
export type BancoMode = ExtraMode;

/** The core placement config for the banco days, or undefined when none. */
export function bancoPlacement(
  config: Pick<SplitConfig, "banco" | "bancoMode" | "bancoRule">,
  from: string,
  to: string,
): ExtraPlacement | undefined {
  if (config.banco <= 0) return undefined;
  return {
    days: config.banco,
    allowed: (d) =>
      compareDate(d, from) >= 0 && compareDate(d, to) <= 0 && ruleAllows(config.bancoRule, d),
    attach: config.bancoMode === "attach",
    // Attach mode falls back to a separate block when no period fits.
    separate: true,
    preferAttach: config.bancoMode === "attach",
  };
}

export interface Scheme {
  parts: number[];
  /** Matches one of the employer (RH) example schemes. */
  isRH: boolean;
  /** Best achievable total rest (sum of each block's best window; estimate). */
  maxRest: number;
}

/**
 * All valid vacation partitions of `availableDays` into `periods` blocks under
 * the floor (one block ≥ minMain, others ≥ minOther), ranked by best
 * achievable rest. RH example schemes are flagged. Ranked by the true
 * non-overlapping placement (`solveSplit`, BACKLOG C5) — including the banco
 * de horas days, since they compete for the same calendar as everything else
 * — not an independent per-block estimate, so the ordering matches what the
 * calendar view can actually achieve.
 */
export function buildSchemes(
  cal: Calendar,
  availableDays: number,
  periods: number,
  extra: ExtraPlacement | undefined,
  minMain: number,
  minOther: number,
  from: string,
  to: string,
  allowStart: ((startDate: string, cal: Calendar) => boolean) | undefined,
  rhPresets: number[][],
  /** Block lengths are working days (dias úteis). */
  workingDays = false,
): Scheme[] {
  const partitions = partitionsInto(availableDays, periods, minOther).filter(
    (p) => Math.max(...p) >= minMain,
  );
  const key = (p: number[]) => [...p].sort((a, b) => a - b).join(",");
  const rhKeys = new Set(rhPresets.map(key));
  // Shared across every partition: block lengths repeat heavily (e.g. "5" in
  // nearly every 30-day/3-period CLT split), so this avoids recomputing
  // optimizeSingleBlock for the same length once per partition.
  const candidateCache = new Map<number, VacationWindow[]>();
  const extraCache: ExtraCache = { attached: new Map() };

  return partitions
    .map((parts) => {
      let maxRest = 0;
      try {
        maxRest = solveSplit(cal, { totalDays: availableDays, parts }, from, to, {
          allowStart,
          candidateCache,
          extra,
          extraCache,
          unit: workingDays ? "working" : "calendar",
        }).totalRestDays;
      } catch {
        // No non-overlapping placement fits this partition in the window —
        // rank it last rather than hide it (mirrors bestSplit's skip logic).
      }
      return { parts, isRH: rhKeys.has(key(parts)), maxRest };
    })
    .sort((a, b) => b.maxRest - a.maxRest || Number(b.isRH) - Number(a.isRH));
}

/**
 * Load national (computed, always incl. optional points) + state + municipal
 * (if a city is chosen) holidays for the period. Municipal is fetched lazily.
 */
export async function loadHolidays(
  uf: string,
  cityIbge: number | null,
  from: string,
  to: string,
  /**
   * Civil-servant bond: include servants-only days off. `statutory`: a state
   * servants-only day replaces a national facultativo on the same date (more
   * specific); `celetista`: the general national one wins (the servants-only
   * days start unchecked for a celetista).
   */
  servant?: "statutory" | "celetista",
): Promise<HolidaySets> {
  const fy = Number(from.slice(0, 4));
  const ty = Number(to.slice(0, 4));
  const national: Holiday[] = [];
  const facultative: Holiday[] = [];
  const regional: Holiday[] = [];
  // Servants-only days off exist only for the civil-servant regime.
  const forUser = (h: Holiday) => servant != null || h.audience !== "servants";
  for (let y = fy; y <= ty; y++) {
    const stateOptional: Holiday[] = [];
    // Optional state days (servants-only) aren't general days off: list them
    // with the facultativos so the user decides.
    for (const h of brStateHolidays(uf, y).filter(forUser)) {
      (h.observance === "optional" ? stateOptional : regional).push(h);
    }
    // One facultativo per date (e.g. GO Carnaval / Dia do Servidor exist at
    // both levels): see `servant` for which one wins.
    const nat = brNationalHolidays(y).filter(forUser);
    for (const h of nat) if (h.observance !== "optional") national.push(h);
    const natOpt = nat.filter((h) => h.observance === "optional");
    const general = (h: Holiday) => h.audience !== "servants";
    const winner = (st: Holiday, n: Holiday) =>
      servant === "celetista" && general(n) && !general(st) ? n : st;
    const byDate = new Map(natOpt.map((h) => [h.date, h]));
    for (const st of stateOptional) {
      const n = byDate.get(st.date);
      byDate.set(st.date, n ? winner(st, n) : st);
    }
    facultative.push(...byDate.values());
  }
  facultative.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const municipal =
    cityIbge != null
      ? await brMunicipalHolidays(uf, cityIbge, fy, ty, asset("/data/holidays"))
      : [];
  // Count/consider only occurrences within the actual [from, to] window
  // (ISO strings compare lexicographically), so a 12-month span crossing two
  // calendar years isn't double-counted.
  const inRange = (h: Holiday) => h.date >= from && h.date <= to;
  return {
    national: national.filter(inRange),
    regional: regional.filter(inRange),
    municipal: municipal.filter(inRange),
    facultative: facultative.filter(inRange),
    custom: [],
  };
}

/**
 * Calendar from a working week + all holidays, minus any dates the user
 * unchecked (e.g. "I'll work on Independência this year").
 */
export function buildCalendar(
  week: WorkingWeek,
  sets: HolidaySets,
  excluded: ReadonlySet<string>,
): Calendar {
  const hs: Holiday[] = [
    ...sets.national,
    ...sets.regional,
    ...sets.municipal,
    ...sets.facultative,
    ...sets.custom,
  ].filter((h) => !excluded.has(h.date));
  return createCalendar(week, hs);
}

export interface PeriodOptions {
  /** `vacation` = a vacation block; `extra` = a block of banco days only. */
  kind: "vacation" | "extra";
  /** Days booked: vacation length, or the banco days for an `extra` block. */
  length: number;
  /** Banco days attached to this vacation period's options (0 when none). */
  attachedDays: number;
  /** Best window per start-month, ranked by total rest (most first). */
  options: VacationWindow[];
  /** Every candidate start date in range for this length (feeds the heatmap). */
  allWindows: VacationWindow[];
}

const byRest = (a: VacationWindow, b: VacationWindow) =>
  b.totalRestDays - a.totalRestDays || (a.startDate < b.startDate ? -1 : 1);

/** The best window per start-month, ranked by total rest. */
function bestPerMonth(all: readonly VacationWindow[]): VacationWindow[] {
  const byMonth = new Map<string, VacationWindow>();
  for (const w of all) {
    const key = w.startDate.slice(0, 7);
    const cur = byMonth.get(key);
    if (!cur || w.totalRestDays > cur.totalRestDays) byMonth.set(key, w);
  }
  return [...byMonth.values()].sort(byRest);
}

/**
 * For each block size, the best placement per start-month across the window,
 * ranked by total rest. Lets the user pick which month to take each period
 * (e.g. "Jul +3", "Ago +3"), instead of a single greedy placement. Also
 * returns every candidate (not just the by-month best) for the heatmap view
 * (BACKLOG F1) — reuses this same scan instead of recomputing it.
 */
export function computePeriods(
  cal: Calendar,
  parts: number[],
  from: string,
  to: string,
  allowStart?: (startDate: string, cal: Calendar) => boolean,
  /** Per-period search range (e.g. one semester each); default `[from, to]`. */
  ranges?: readonly [string, string][],
  /** Block lengths are working days (dias úteis). */
  workingDays = false,
): PeriodOptions[] {
  return parts.map((length, i) => {
    const [lo, hi] = ranges?.[i] ?? [from, to];
    const all = optimizeSingleBlock(cal, {
      lengthDays: length,
      from: lo,
      to: hi,
      unit: workingDays ? "working" : "calendar",
      limit: Infinity,
      allowStart,
    });
    return { kind: "vacation", length, attachedDays: 0, options: bestPerMonth(all), allWindows: all };
  });
}

export interface BancoOptions {
  /** Each vacation period with the banco days attached (null: not allowed). */
  attached: PeriodOptions[] | null;
  /** The banco days as a block of their own (null: not allowed / no fit). */
  separate: PeriodOptions | null;
  /** Every feasible placement, most total rest first. */
  plans: ExtraPlan[];
}

/**
 * Where the banco days can go for the given vacation periods: attached to
 * each period (best attached window per month) and/or as a separate block,
 * with every feasible placement ranked as a full conflict-free plan.
 */
export function computeBancoOptions(
  cal: Calendar,
  base: PeriodOptions[],
  extra: ExtraPlacement,
  from: string,
  to: string,
): BancoOptions {
  const attached = extra.attach
    ? base.map((p): PeriodOptions => {
        const all = p.allWindows
          .map((w) => attachExtraDays(cal, w, extra))
          .filter((w): w is VacationWindow => w !== null);
        return { ...p, attachedDays: extra.days, options: bestPerMonth(all), allWindows: all };
      })
    : null;
  let separate: PeriodOptions | null = null;
  if (extra.separate) {
    const all = extraDaysBlocks(cal, extra, from, to);
    if (all.length) {
      separate = { kind: "extra", length: extra.days, attachedDays: 0, options: bestPerMonth(all), allWindows: all };
    }
  }
  const plans = rankExtraPlans(
    base.map((p) => p.options),
    attached?.map((p) => p.options) ?? null,
    separate?.options ?? null,
  );
  return { attached, separate, plans };
}

/** The period list the calendar shows for a given banco placement. */
export function periodsForTarget(
  base: PeriodOptions[],
  banco: BancoOptions,
  target: ExtraTarget,
): PeriodOptions[] {
  if (target === "separate") return banco.separate ? [...base, banco.separate] : base;
  return base.map((p, i) => (i === target && banco.attached ? banco.attached[i]! : p));
}

/** Parse "14, 11, 5" into `[14, 11, 5]` (ignores blanks/non-numbers). */
export function parseParts(input: string): number[] {
  return input
    .split(/[,\s]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}
