import { t } from "@feriadex/i18n";
import { asset } from "../lib/asset";
import { PrivacyPrefsLink } from "./PrivacyPrefsLink";
import { DonateButton } from "./DonateButton";
import s from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={s.footer}>
      <nav className={s.links} aria-label={t("footer.legal")}>
        <DonateButton className={s.donate} label={t("donate.cta")} />
        <a className={s.link} href={asset("/politica-privacidade")}>
          {t("footer.privacy")}
        </a>
        <a className={s.link} href={asset("/termos")}>
          {t("footer.terms")}
        </a>
        <PrivacyPrefsLink className={s.linkBtn} />
      </nav>
      <span className={s.copy}>
        © 2026 {t("app.title")} · {t("footer.rights")} · {t("footer.by")}{" "}
        <a
          className={s.link}
          href="https://github.com/k4rkarov"
          target="_blank"
          rel="noopener noreferrer"
        >
          @k4rkarov
        </a>
      </span>
    </footer>
  );
}
