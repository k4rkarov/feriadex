"use client";

import { useEffect } from "react";

/**
 * Keeps `#id` in view when the page is opened with that hash: the planner
 * above fills in after hydration and pushes the target down, so the
 * browser's initial jump lands in the wrong place. Re-aligns while the
 * layout settles (≤ 3 s) and stops as soon as the user scrolls.
 */
export function HashScroll({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    const el = document.getElementById(id);
    if (!el) return;
    let stop = false;
    const halt = () => {
      stop = true;
    };
    const opts = { passive: true, once: true } as const;
    window.addEventListener("wheel", halt, opts);
    window.addEventListener("touchmove", halt, opts);
    window.addEventListener("keydown", halt, opts);
    const ro = new ResizeObserver(() => {
      if (!stop) el.scrollIntoView({ block: "start" });
    });
    ro.observe(document.body);
    const timer = setTimeout(() => ro.disconnect(), 3000);
    return () => {
      halt();
      ro.disconnect();
      clearTimeout(timer);
      window.removeEventListener("wheel", halt);
      window.removeEventListener("touchmove", halt);
      window.removeEventListener("keydown", halt);
    };
  }, [id]);
  return null;
}
