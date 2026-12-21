import { useSyncExternalStore } from "react";
import { DEFAULT_REGIME, type Regime } from "./regime";

// Tiny shared store so the header (outside the optimizer tree) follows the
// regime picked in the form.
let current: Regime = DEFAULT_REGIME;
const listeners = new Set<() => void>();

export function setCurrentRegime(r: Regime): void {
  if (r === current) return;
  current = r;
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useCurrentRegime = (): Regime =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULT_REGIME,
  );
