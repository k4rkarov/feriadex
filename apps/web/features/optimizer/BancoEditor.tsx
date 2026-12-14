import type { DateRule } from "@feriadex/core";
import { t, type MessageKey } from "@feriadex/i18n";
import { InfoTip } from "../../components/InfoTip";
import type { BancoMode } from "./model";
import s from "./BancoEditor.module.css";

export interface BancoSettings {
  mode: BancoMode;
  rule: DateRule;
}

const MODES: BancoMode[] = ["attach", "separate"];
const RULE_KINDS = ["any", "month"] as const;

/**
 * Banco de horas options, shown once there are banco days: how they're placed
 * (attached to a vacation period / separate), whether they're limited to one
 * month and — attached to a month — which period they go with.
 */
export function BancoEditor({
  value,
  onChange,
  from,
  periods,
  target,
  feasible,
  onTarget,
}: {
  value: BancoSettings;
  onChange: (next: BancoSettings) => void;
  /** Search window start: seeds the month when switching to a month rule. */
  from: string;
  /** Number of vacation periods (radio options 1..n). */
  periods: number;
  /** Period the banco is attached to (0-based), when known. */
  target: number | null;
  /** Periods the banco can actually attach to (others are disabled). */
  feasible: ReadonlySet<number>;
  onTarget: (period: number) => void;
}) {
  const rule = value.rule;
  const showPeriods = value.mode === "attach" && rule.kind === "month";

  return (
    <div className={s.wrap}>
      <div className={s.row}>
        <label className={s.field}>
          <span>
            {t("banco.mode")}
            <InfoTip text={t("banco.mode.info")} />
          </span>
          <select
            value={value.mode}
            onChange={(e) => onChange({ ...value, mode: e.target.value as BancoMode })}
          >
            {MODES.map((m) => (
              <option key={m} value={m}>
                {t(`banco.mode.${m}` as MessageKey)}
              </option>
            ))}
          </select>
        </label>

        <label className={s.field}>
          <span>
            {t("banco.rule")}
            <InfoTip text={t("banco.rule.info")} />
          </span>
          <select
            value={rule.kind}
            onChange={(e) =>
              onChange({
                ...value,
                rule:
                  e.target.value === "month"
                    ? { kind: "month", month: Number(from.slice(5, 7)) }
                    : { kind: "any" },
              })
            }
          >
            {RULE_KINDS.map((k) => (
              <option key={k} value={k}>
                {t(`banco.rule.${k}` as MessageKey)}
              </option>
            ))}
          </select>
        </label>

        {rule.kind === "month" && (
          <label className={s.field}>
            <span>{t("banco.month")}</span>
            <select
              value={rule.month}
              onChange={(e) =>
                onChange({ ...value, rule: { kind: "month", month: Number(e.target.value) } })
              }
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {t(`month.${i}` as MessageKey)}
                </option>
              ))}
            </select>
          </label>
        )}

        {showPeriods && (
          <div className={s.field}>
            <span>{t("banco.activateIn")}</span>
            <div className={s.radios} role="radiogroup" aria-label={t("banco.activateIn")}>
              {Array.from({ length: periods }, (_, i) => (
                <label key={i} className={s.radio}>
                  <input
                    type="radio"
                    name="banco-period"
                    checked={target === i}
                    disabled={!feasible.has(i)}
                    onChange={() => onTarget(i)}
                  />
                  {i + 1}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
