import { useSyncExternalStore } from "react";

// Open state of the donation dialog: any "Apoie" button opens it, the dialog
// (mounted once in the layout) reads it.
let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function openDonate(): void {
  open = true;
  emit();
}

export function closeDonate(): void {
  open = false;
  emit();
}

export const useDonateOpen = (): boolean =>
  useSyncExternalStore(subscribe, () => open, () => false);
