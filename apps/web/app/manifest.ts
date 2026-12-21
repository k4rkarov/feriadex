import type { MetadataRoute } from "next";
import { t } from "@feriadex/i18n";
import { asset } from "../lib/asset";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t("app.pageTitle"),
    short_name: t("app.title"),
    description: t("meta.description"),
    lang: "pt-BR",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#f6f7f9",
    theme_color: "#2563eb",
    icons: [
      { src: asset("/images/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/images/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
  };
}
