import type {
  Calendar,
  ISODate,
  SplitConstraints,
  SplitScheme,
} from "@feriadex/core";

/**
 * A jurisdiction's labor policy: the split constraints (legal floor) plus
 * sell-back rules and the employer/common presets offered in the UI.
 */
export interface LaborPolicy extends SplitConstraints {
  id: string;
  countryCode: string;
  label: string;
  /**
   * Yearly vacation entitlement in days (CLT and servidor: 30). Undefined =
   * no legal entitlement (PJ): the user types any total.
   */
  annualDays?: number;
  /**
   * Smallest block used when SUGGESTING schemes (not a legal floor): a regime
   * with no legal minimum (servidor) would otherwise rank odd splits such as
   * 28+1+1 first. The user can still build any legal split by hand.
   */
  suggestMinBlockDays?: number;
  /** Days are counted in working days (dias úteis, e.g. MG servants). */
  countsWorkingDays?: boolean;
  // `fixedParts` (e.g. raios X: 20 + 20) comes from core `SplitConstraints`.
  /**
   * Block i must fall in the i-th equal slice of the search window (raios X:
   * one 20-day block per semester).
   */
  blockPerSlice?: boolean;
  /** Whether the worker may sell part of the entitlement (abono pecuniário). */
  allowSellBack: boolean;
  /** Max fraction that may be sold (e.g. 1/3). */
  maxSellBackFraction: number;
  /** Ready-made schemes surfaced to the user (editable). */
  presets: SplitScheme[];
  /**
   * Legal gate for a vacation start date (e.g. CLT Art. 134 §3). Signature
   * matches `OptimizeOptions.allowStart`, so it is passed straight to the
   * optimizer/solver as `allowStart` — illegal starts are never proposed.
   */
  vacationStartAllowed?: (startDate: ISODate, cal: Calendar) => boolean;
}
