import {
  CLT,
  MAGISTRATURA_MP,
  PJ,
  SERVIDOR,
  SERVIDOR_DOCENTE,
  SERVIDOR_RAIOS_X,
  SERVIDOR_MG,
  type LaborPolicy,
} from "@feriadex/policies";
import type { MessageKey } from "@feriadex/i18n";

/**
 * Work regime picked in the form: PJ (free), CLT, or civil servant — either
 * statutory (`fp`, estatutário) or hired under the CLT (`fpc`, celetista).
 */
export type Regime = "pj" | "clt" | "fp" | "fpc";
/** The 3 buttons of the regime selector (`fp` stands for both servant bonds). */
export type RegimeGroup = "pj" | "clt" | "fp";

export const REGIME_GROUPS: readonly RegimeGroup[] = ["pj", "clt", "fp"];
/** Servant bond options (second selector, shown for the `fp` group). */
export const SERVANT_BONDS = ["fp", "fpc"] as const;
export const DEFAULT_REGIME: Regime = "clt";

const ALL: readonly string[] = ["pj", "clt", "fp", "fpc"];
export const isRegime = (v: unknown): v is Regime => typeof v === "string" && ALL.includes(v);

export const groupOf = (r: Regime): RegimeGroup => (r === "fpc" ? "fp" : r);
export const isServant = (r: Regime): boolean => r === "fp" || r === "fpc";

export const POLICY_OF: Record<Regime, LaborPolicy> = {
  pj: PJ,
  clt: CLT,
  fp: SERVIDOR,
  fpc: CLT,
};

const CLT_LAW = {
  label: "Lei Nº 13.467/2017",
  url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13467.htm",
};

/** Law linked in the header for each regime. */
export const LAW_OF: Record<Regime, { label: string; url: string }> = {
  pj: CLT_LAW,
  clt: CLT_LAW,
  fpc: CLT_LAW,
  fp: {
    label: "Lei Nº 8.112/1990",
    url: "https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm",
  },
};

/**
 * An option of the "Dias disponíveis" menu: a yearly total (null = typed by
 * the user) and the split rules that come with it.
 */
export interface Entitlement {
  id: string;
  days: number | null;
  label: MessageKey;
  policy: LaborPolicy;
}

const CLT_ENTITLEMENTS: readonly Entitlement[] = [
  { id: "30", days: 30, label: "split.avail30", policy: CLT },
  { id: "20", days: 20, label: "split.avail20", policy: CLT },
  { id: "other", days: null, label: "split.availOther", policy: CLT },
];

/** Menu per regime; empty = no legal entitlement (PJ types any total). */
export const ENTITLEMENTS_OF: Record<Regime, readonly Entitlement[]> = {
  pj: [],
  clt: CLT_ENTITLEMENTS,
  fpc: CLT_ENTITLEMENTS,
  fp: [
    { id: "30", days: 30, label: "split.availServant30", policy: SERVIDOR },
    { id: "doc", days: 45, label: "split.availTeacher", policy: SERVIDOR_DOCENTE },
    { id: "mag", days: 60, label: "split.availJudge", policy: MAGISTRATURA_MP },
    { id: "rx", days: 40, label: "split.availXray", policy: SERVIDOR_RAIOS_X },
    { id: "mg", days: 25, label: "split.availMg", policy: SERVIDOR_MG },
    { id: "other", days: null, label: "split.availOther", policy: SERVIDOR },
  ],
};

/** The menu option for an id, falling back to the regime's first one. */
export function entitlementFor(r: Regime, id: string | undefined): Entitlement | undefined {
  const list = ENTITLEMENTS_OF[r];
  return list.find((e) => e.id === id) ?? list[0];
}

/** Menu id that matches a restored day count (e.g. 45 → teachers). */
export function entitlementIdFor(r: Regime, days: number, id?: string): string {
  const list = ENTITLEMENTS_OF[r];
  if (id && list.some((e) => e.id === id)) return id;
  return list.find((e) => e.days === days)?.id ?? "other";
}
