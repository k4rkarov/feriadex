"use client";

import { t } from "@feriadex/i18n";
import { CONSENT_CATEGORIES } from "../lib/consent";
import { openConsentPanel } from "../lib/consentStore";

/** Footer button that reopens the consent banner (only when it applies). */
export function PrivacyPrefsLink({ className }: { className?: string }) {
  if (CONSENT_CATEGORIES.length === 0) return null;
  return (
    <button type="button" className={className} onClick={openConsentPanel}>
      {t("consent.prefs")}
    </button>
  );
}
