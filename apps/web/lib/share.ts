import type { DateRule, ExtraMode, ExtraTarget, WorkingWeek } from "@feriadex/core";
import { BR_STATES } from "@feriadex/holidays";
import { isISODate } from "./brDate";
import { isRegime, type Regime } from "./regime";
import { decodeCustom, encodeCustom, type CustomHoliday } from "./customHolidays";
import {
  MAX_AVAILABLE_DAYS,
  MAX_BANCO_DAYS,
  MAX_BLOCKS,
  MAX_EXCLUDED,
} from "./limits";

/** A shareable study, encoded as readable query params. */
export interface Study {
  uf: string;
  city: number | null;
  regime: Regime;
  availableDays: number;
  div: number[]; // selected block sizes, e.g. [14, 11, 5]
  banco: number;
  bancoMode: ExtraMode;
  bancoRule: DateRule;
  /** Where the banco days were placed (period index or separate); null = best. */
  bancoTarget: ExtraTarget | null;
  from: string;
  to: string;
  week: WorkingWeek;
  excluded: string[]; // holiday dates the user unchecked
  /** Off-by-default dates the user checked (servants-only days, celetista). */
  optIn?: string[];
  /** "Dias disponíveis" menu id when it isn't implied by the days (e.g. "doc"). */
  entitlement?: string;
  /** Blocks built by hand ("Montar o meu") instead of a suggestion. */
  ownBlocks?: boolean;
  picks: string[]; // start date of the window chosen in each period
  custom: CustomHoliday[]; // "Meus feriados"
}

/** `m_2` = any day of February; any date → "" (omitted). */
function ruleToStr(r: DateRule): string {
  return r.kind === "month" ? `m_${r.month}` : "";
}

function strToRule(raw: string): DateRule | undefined {
  const m = /^m_(\d{1,2})$/.exec(raw);
  const month = m ? intIn(m[1]!, 1, 12) : undefined;
  return month ? { kind: "month", month } : undefined;
}

const weekToStr = (w: WorkingWeek): string =>
  w.map((on, i) => (on ? String(i) : "")).join("");

const strToWeek = (s: string): WorkingWeek => {
  const set = new Set(s.split("").map(Number));
  return [0, 1, 2, 3, 4, 5, 6].map((i) => set.has(i)) as unknown as WorkingWeek;
};

/** Build the query string (no leading "?") for a study. */
export function encodeStudy(s: Study): string {
  const p = new URLSearchParams();
  if (s.uf) p.set("uf", s.uf);
  if (s.city != null) p.set("city", String(s.city));
  p.set("reg", s.regime);
  p.set("dias", String(s.availableDays));
  if (s.div.length) p.set("div", s.div.join("-"));
  if (s.banco) {
    p.set("banco", String(s.banco));
    if (s.bancoMode === "separate") p.set("bm", "s");
    const rule = s.bancoRule ? ruleToStr(s.bancoRule) : "";
    if (rule) p.set("bq", rule);
    if (s.bancoTarget != null)
      p.set("bp", s.bancoTarget === "separate" ? "0" : String(s.bancoTarget + 1));
  }
  p.set("de", s.from);
  p.set("ate", s.to);
  p.set("sem", weekToStr(s.week));
  if (s.excluded.length) p.set("exc", s.excluded.join(","));
  if (s.optIn?.length) p.set("inc", s.optIn.join(","));
  if (s.entitlement && /^[a-z]{2,5}$/.test(s.entitlement)) p.set("cat", s.entitlement);
  if (s.ownBlocks) p.set("mb", "1");
  if (s.picks?.length) p.set("ini", s.picks.join(","));
  if (s.custom?.length) p.set("meus", encodeCustom(s.custom));
  return p.toString();
}

const UFS = new Set(BR_STATES.map((s) => s.uf));

/** Integer in [min, max], or undefined. */
const intIn = (raw: string | null, min: number, max: number): number | undefined => {
  if (raw == null || !/^\d+$/.test(raw)) return undefined;
  const v = Number(raw);
  return v >= min && v <= max ? v : undefined;
};

/**
 * Parse whatever params are present; everything is optional. Untrusted input
 * (shared links, stored recents): anything malformed or out of bounds is
 * dropped, so the field keeps its default instead of crashing or hanging.
 */
export function parseStudy(qs: string): Partial<Study> {
  const p = new URLSearchParams(qs);
  const out: Partial<Study> = {};
  if (p.has("uf")) {
    const uf = p.get("uf") ?? "";
    if (uf === "" || UFS.has(uf)) out.uf = uf;
  }
  if (p.has("city")) out.city = intIn(p.get("city"), 1, 9_999_999) ?? null;
  const reg = p.get("reg");
  if (isRegime(reg)) out.regime = reg;
  // Links from before the 3-way selector: clt=1 (CLT) / clt=0 (PJ).
  else if (p.has("clt")) out.regime = p.get("clt") === "1" ? "clt" : "pj";
  if (p.has("dias")) out.availableDays = intIn(p.get("dias"), 1, MAX_AVAILABLE_DAYS);
  if (p.has("div")) {
    const div = p.get("div")!.split("-").map((n) => intIn(n, 1, MAX_AVAILABLE_DAYS));
    if (div.length <= MAX_BLOCKS && div.every((n) => n !== undefined)) out.div = div as number[];
  }
  if (p.has("banco")) out.banco = intIn(p.get("banco"), 0, MAX_BANCO_DAYS);
  if (p.get("bm") === "s") out.bancoMode = "separate";
  else if (p.has("bm")) out.bancoMode = "attach";
  if (p.has("bq")) {
    const rule = strToRule(p.get("bq")!);
    if (rule) out.bancoRule = rule;
  }
  if (p.has("bp")) {
    const bp = intIn(p.get("bp"), 0, MAX_BLOCKS);
    if (bp !== undefined) out.bancoTarget = bp === 0 ? "separate" : bp - 1;
  }
  const de = p.get("de");
  if (de && isISODate(de)) out.from = de;
  const ate = p.get("ate");
  if (ate && isISODate(ate)) out.to = ate;
  if (p.has("sem")) out.week = strToWeek(p.get("sem")!);
  if (p.has("exc"))
    out.excluded = p.get("exc")!.split(",").filter(isISODate).slice(0, MAX_EXCLUDED);
  if (p.has("inc"))
    out.optIn = p.get("inc")!.split(",").filter(isISODate).slice(0, MAX_EXCLUDED);
  const cat = p.get("cat");
  if (cat && /^[a-z]{2,5}$/.test(cat)) out.entitlement = cat;
  if (p.get("mb") === "1") out.ownBlocks = true;
  if (p.has("ini")) {
    const picks = p.get("ini")!.split(",");
    // +1: banco days placed as a block of their own are an extra period.
    if (picks.length <= MAX_BLOCKS + 1 && picks.every(isISODate)) out.picks = picks;
  }
  if (p.has("meus")) {
    const custom = decodeCustom(p.get("meus")!);
    if (custom.length) out.custom = custom;
  }
  return out;
}
