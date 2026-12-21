import { t } from "@feriadex/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { HowItWorks } from "./HowItWorks";
import { LawLink } from "./LawLink";
import { asset } from "../lib/asset";
import s from "./Header.module.css";

export function Header() {
  return (
    <header className={s.header}>
      {/* Plain <picture>: static export can't use next/image's default
          loader. WebP (~26 KB) with a PNG fallback; width/height reserve the
          space (no layout shift). */}
      <picture>
        <source srcSet={asset("/images/logo.webp")} type="image/webp" />
        <img
          className={s.logo}
          src={asset("/images/logo-480.png")}
          alt={t("app.title")}
          width={480}
          height={141}
        />
      </picture>
      <div className={s.actions}>
        <HowItWorks />
        <LawLink className={s.law} />
        <ThemeToggle />
      </div>
    </header>
  );
}
