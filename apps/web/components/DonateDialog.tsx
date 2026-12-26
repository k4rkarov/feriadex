"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@feriadex/i18n";
import { PIX_KEY, PIX_QR_PATH } from "../lib/donate";
import { closeDonate, useDonateOpen } from "../lib/donateStore";
import { asset } from "../lib/asset";
import s from "./DonateDialog.module.css";

/**
 * "Apoie o Feriadex": Pix QR code plus a button that copies the key.
 * Native <dialog> (focus trap + Esc for free); a click on the backdrop closes.
 */
export function DonateDialog() {
  const open = useDonateOpen();
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const copy = () => {
    navigator.clipboard
      ?.writeText(PIX_KEY)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby="donate-title"
      onClose={closeDonate}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDonate();
      }}
    >
      <div className={s.body}>
        <button type="button" className={s.close} onClick={closeDonate} aria-label={t("donate.close")}>
          ×
        </button>
        <h2 id="donate-title" className={s.title}>
          {t("donate.title")}
        </h2>
        <p className={s.text}>{t("donate.text")}</p>
        {open && (
          <img className={s.qr} src={asset(PIX_QR_PATH)} alt={t("donate.qrAlt")} width={196} height={196} />
        )}
        <p className={s.hint}>{t("donate.scan")}</p>
        <code className={s.key}>{PIX_KEY}</code>
        <button type="button" className={s.copy} onClick={copy} autoFocus>
          {copied ? t("donate.copied") : t("donate.copy")}
        </button>
      </div>
    </dialog>
  );
}
