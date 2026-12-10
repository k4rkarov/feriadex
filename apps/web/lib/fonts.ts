import { Outfit } from "next/font/google";

/**
 * App typeface. `next/font` downloads Outfit at build time and self-hosts it
 * with the static export — no request to Google at runtime.
 */
export const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-outfit",
});
