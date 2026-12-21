"use client";

import { useEffect, useState } from "react";
import { t } from "@feriadex/i18n";
import { CONSENT_CATEGORIES, type ConsentCategory } from "../lib/consent";
import {
  closeConsentPanel,
  saveConsent,
  useConsentChoice,
  useConsentPanelOpen,
} from "../lib/consentStore";
import { asset } from "../lib/asset";
import s from "./ConsentBanner.module.css";

/**
 * LGPD consent banner: shown on the first visit when an optional script is
 * configured, and again from the footer's "Preferências de privacidade".
 * Accept and reject are equally prominent; nothing loads before a choice.
 */
export function ConsentBanner() {
  const choice = useConsentChoice();
  const reopened = useConsentPanelOpen();
  const [mounted, setMounted] = useState(false);
  const [custom, setCustom] = useState(false);
  const [picks, setPicks] = useState<Record<ConsentCategory, boolean>>({ analytics: false, ads: false });
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (choice) setPicks({ analytics: choice.analytics, ads: choice.ads });
  }, [choice]);

  if (!mounted || CONSENT_CATEGORIES.length === 0 || (choice && !reopened)) return null;

  const all = (on: boolean) => saveConsent({ analytics: on, ads: on });

  return (
    <div className={s.banner} role="dialog" aria-label={t("consent.title")}>
      <p className={s.text}>
        <strong>{t("consent.title")}</strong> {t("consent.body")}{" "}
        <a className={s.link} href={asset("/politica-privacidade")}>
          {t("consent.more")}
        </a>
      </p>
      {custom && (
        <div className={s.options}>
          {CONSENT_CATEGORIES.map((c) => (
            <label key={c} className={s.option}>
              <input
                type="checkbox"
                checked={picks[c]}
                onChange={(e) => setPicks((p) => ({ ...p, [c]: e.target.checked }))}
              />
              {t(`consent.cat.${c}`)}
            </label>
          ))}
        </div>
      )}
      <div className={s.actions}>
        <button type="button" className={s.btn} onClick={() => all(false)}>
          {t("consent.reject")}
        </button>
        {custom ? (
          <button type="button" className={s.btn} onClick={() => saveConsent(picks)}>
            {t("consent.save")}
          </button>
        ) : (
          <button type="button" className={s.btn} onClick={() => setCustom(true)}>
            {t("consent.customize")}
          </button>
        )}
        <button type="button" className={s.btn} onClick={() => all(true)}>
          {t("consent.accept")}
        </button>
        {reopened && choice && (
          <button type="button" className={s.close} onClick={closeConsentPanel} aria-label={t("common.close")}>
            ×
          </button>
        )}
      </div>
    </div>
  );
}
