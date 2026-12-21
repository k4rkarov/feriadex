"use client";

import { LAW_OF } from "../lib/regime";
import { useCurrentRegime } from "../lib/regimeStore";

/** Header link to the law behind the regime picked in the form. */
export function LawLink({ className }: { className?: string }) {
  const law = LAW_OF[useCurrentRegime()];
  return (
    <a className={className} href={law.url} target="_blank" rel="noopener noreferrer">
      {law.label}
    </a>
  );
}
