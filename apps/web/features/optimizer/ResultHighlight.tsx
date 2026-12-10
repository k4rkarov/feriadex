import { t } from "@feriadex/i18n";
import s from "./ResultHighlight.module.css";

/**
 * The headline of the result: how many rest days the plan gains for free.
 * Re-mounted (via `key`) when the number changes so the pop animation replays.
 */
export function ResultHighlight({
  extras,
  vacationDays,
  restDays,
}: {
  extras: number;
  vacationDays: number;
  restDays: number;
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
        {t("celebrate.sub.a")} <strong>{vacationDays}</strong> {t("celebrate.sub.b")}{" "}
        <strong>{restDays}</strong> {t("celebrate.sub.c")}
      </p>
    </div>
  );
}
