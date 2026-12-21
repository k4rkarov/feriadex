import { useSyncExternalStore } from "react";
import { readConsent, writeConsent, type ConsentCategory, type ConsentChoice } from "./consent";

// Shared consent state: the banner writes it, gates and the footer read it.
let choice: ConsentChoice | null | undefined; // undefined = not read yet
let panelOpen = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const current = (): ConsentChoice | null => {
  if (choice === undefined) choice = readConsent();
  return choice;
};

export function saveConsent(c: Omit<ConsentChoice, "v">): void {
  choice = writeConsent(c);
  panelOpen = false;
  emit();
}

/** Reopen the preferences panel (footer link). */
export function openConsentPanel(): void {
  panelOpen = true;
  emit();
}

export function closeConsentPanel(): void {
  panelOpen = false;
  emit();
}

/** The stored choice (null = none yet). Server snapshot: null. */
export const useConsentChoice = (): ConsentChoice | null =>
  useSyncExternalStore(subscribe, current, () => null);

export const useConsentPanelOpen = (): boolean =>
  useSyncExternalStore(subscribe, () => panelOpen, () => false);

/** Whether a category was explicitly accepted. */
export const useConsent = (cat: ConsentCategory): boolean =>
  Boolean(useConsentChoice()?.[cat]);
