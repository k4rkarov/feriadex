import { t } from "@feriadex/i18n";
import s from "./Hero.module.css";

/** Landing headline: short promise (the detailed pitch lives in the header). */
export function Hero() {
  return (
    <section className={s.hero}>
      <h1 className={s.title}>
        <span className={s.gradient}>{t("hero.title")}</span>
      </h1>
      <p className={s.subtitle}>{t("hero.subtitle")}</p>
    </section>
  );
}
