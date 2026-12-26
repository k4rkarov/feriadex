"use client";

import { openDonate } from "../lib/donateStore";

/** A button that opens the donation dialog. */
export function DonateButton({ className, label }: { className?: string; label: string }) {
  return (
    <button type="button" className={className} onClick={openDonate}>
      {label}
    </button>
  );
}
