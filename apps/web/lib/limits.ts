/**
 * Input bounds for the optimizer UI. Not labor rules (those live in
 * packages/policies) — these keep the search space small enough that a typed
 * value or a crafted shared link can't freeze the tab.
 */

/** Max vacation days per study (two accrued CLT periods = 60). */
export const MAX_AVAILABLE_DAYS = 60;

/** Max "banco de horas" days (attached to a period or as their own block). */
export const MAX_BANCO_DAYS = 60;

/**
 * Max free-mode blocks. core's `bestAssignment` is exponential in the number
 * of periods (measured: 5 blocks ≈ 1s, 6 ≈ 11s, 7+ freezes) — raise only after
 * that search is made polynomial.
 */
export const MAX_BLOCKS = 5;

/** Max search window, in days (~2 years). */
export const MAX_RANGE_DAYS = 2 * 366;

/** Max holidays a user can create ("Meus feriados"). */
export const MAX_CUSTOM_HOLIDAYS = 50;

/** Max length of a user-created holiday name. */
export const MAX_CUSTOM_NAME = 60;

/** Max excluded holiday dates carried in a study. */
export const MAX_EXCLUDED = 500;
