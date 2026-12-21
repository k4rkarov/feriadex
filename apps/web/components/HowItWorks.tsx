"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@feriadex/i18n";
import { REGIME_GROUPS } from "../lib/regime";
import s from "./HowItWorks.module.css";

const STEPS = ["how.step1", "how.step2", "how.step3", "how.step4"] as const;

/** Header button that opens a short explanation of what Feriadex does. */
export function HowItWorks() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={s.wrap} ref={ref}>
      <button
        type="button"
        className={s.btn}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className={s.icon}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
        {t("hero.more")}
      </button>
      {open && (
        <div className={s.pop} role="dialog" aria-label={t("hero.more")}>
          <div className={s.body}>
            <p className={s.text}>{t("app.tagline")}</p>
            <p className={s.heading}>{t("how.stepsTitle")}</p>
            <ol className={s.list}>
              {STEPS.map((k) => (
                <li key={k}>{t(k)}</li>
              ))}
            </ol>
            <p className={s.heading}>{t("how.regimes")}</p>
            <ul className={s.list}>
              {REGIME_GROUPS.map((r) => (
                <li key={r}>{t(`regime.hint.${r}`)}</li>
              ))}
            </ul>
            <p className={s.note}>{t("how.privacy")}</p>
          </div>
          <button
            type="button"
            className={s.close}
            onClick={() => setOpen(false)}
            aria-label={t("common.close")}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
