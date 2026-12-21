// Public entry for @feriadex/core. Consumers import from here only.

export type { ISODate } from "./calendar/date";
export {
  addDays,
  compareDate,
  dayOfWeek,
  diffDays,
  eachDay,
  nthWeekdayOfMonth,
  splitRange,
  toISO,
  toUTC,
} from "./calendar/date";

export type { Calendar, WorkingWeek } from "./calendar/calendar";
export { createCalendar, DEFAULT_WORKING_WEEK } from "./calendar/calendar";

export { easterSunday } from "./calendar/easter";
export { isAllowedStart } from "./calendar/start-rule";
export { ANY_DATE, ruleAllows, type DateRule } from "./calendar/date-rule";

export type { Holiday, VacationWindow } from "./types";

export { evaluateWindow } from "./bridge/evaluate";
export {
  describeWindow,
  type DayKind,
  type DayMark,
} from "./bridge/describe";
export {
  optimizeSingleBlock,
  rankWindows,
  type OptimizeOptions,
} from "./bridge/optimize";
export {
  windowsOverlap,
  restSpan,
  bestAssignment,
  type Assignment,
} from "./bridge/overlap";

export {
  attachExtraDays,
  extraDaysBlocks,
  type ExtraDays,
} from "./bridge/banco";
export {
  chooseExtraPlan,
  rankExtraPlans,
  type ExtraMode,
  type ExtraPlan,
  type ExtraTarget,
} from "./split/extra-plan";

export {
  validateScheme,
  type SplitScheme,
  type SplitConstraints,
  type ValidationResult,
} from "./split/scheme";
export {
  solveSplit,
  bestSplit,
  type SplitPlan,
  type SolveOptions,
  type ExtraPlacement,
  type ExtraCache,
} from "./split/solve";
export { partitionsInto } from "./split/partitions";
