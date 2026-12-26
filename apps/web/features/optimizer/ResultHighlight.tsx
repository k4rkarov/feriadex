import { t } from "@feriadex/i18n";
import { DonateButton } from "../../components/DonateButton";
import s from "./ResultHighlight.module.css";

/**
 * The headline of the result: how many rest days the plan gains for free.
 * Re-mounted (via `key`) when the number changes so the pop animation replays.
 */
export function ResultHighlight({
  extras,
  vacationDays,
  bancoDays,
  restDays,
  workingDays = false,
}: {
  extras: number;
  vacationDays: number;
  /** Banco de horas days spent in the plan (0 when none). */
  bancoDays: number;
  restDays: number;
  /** Vacation counted in working days (dias úteis). */
  workingDays?: boolean;
}) {
  return (
    <div className={s.card} key={extras}>
      {extras > 0 ? (
        <p className={s.headline}>
          <span className={s.number}>+{extras}</span>
          <span className={s.label}>
            {t(extras === 1 ? "celebrate.day" : "celebrate.days")} {t("celebrate.emoji")}
          </span>
        </p>
      ) : (
        <p className={s.headline}>
          <span className={s.label}>{t("celebrate.none")}</span>
        </p>
      )}
      <p className={s.sub}>
        {t("celebrate.sub.a")} <strong>{vacationDays}</strong> {t(workingDays ? "celebrate.sub.bWorking" : "celebrate.sub.b")}
        {bancoDays > 0 && (
          <>
            {" + "}
            <strong>{bancoDays}</strong> {t("celebrate.sub.banco")}
          </>
        )}
        {t("celebrate.sub.rest")} <strong>{restDays}</strong> {t("celebrate.sub.c")}
      </p>
      {extras > 0 && <DonateButton className={s.donate} label={t("donate.nudge")} />}
    </div>
  );
}
