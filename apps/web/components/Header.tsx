import { t } from "@feriadex/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { HowItWorks } from "./HowItWorks";
import { LawLink } from "./LawLink";
import { asset } from "../lib/asset";
import s from "./Header.module.css";

export function Header() {
  return (
    <header className={s.header}>
      {/* Plain <img>: static export can't use next/image's default loader. */}
      <img
        className={s.logo}
        src={asset("/images/logo.png")}
        alt={t("app.title")}
      />
      <div className={s.actions}>
        <HowItWorks />
        <LawLink className={s.law} />
        <ThemeToggle />
      </div>
    </header>
  );
}
