"use client";

import type { ReactNode } from "react";
import type { ConsentCategory } from "../lib/consent";
import { useConsent } from "../lib/consentStore";

/** Renders its children (e.g. an analytics/ads script) only after consent. */
export function ConsentGate({ category, children }: { category: ConsentCategory; children: ReactNode }) {
  return useConsent(category) ? <>{children}</> : null;
}
