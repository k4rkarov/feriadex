import s from "./Background.module.css";

/**
 * Decorative page backdrop: soft colour glows (mesh gradient) under a faint
 * tiled pattern of vacation doodles. Pure CSS, theme-aware via the design
 * tokens in styles/globals.css; sits behind the content, non-interactive.
 */
export function Background() {
  return (
    <>
      <div className={s.glow} aria-hidden="true" />
      <div className={s.doodles} aria-hidden="true" />
    </>
  );
}
