import type { Metadata } from "next";
import { t } from "@feriadex/i18n";
import { SITE_URL } from "./site";

/** 1200×630 share card (public/images/og.png). */
export const OG_IMAGE = {
  url: `${SITE_URL}/images/og.png`,
  width: 1200,
  height: 630,
  alt: t("meta.ogAlt"),
};

/**
 * Per-page metadata: canonical URL plus Open Graph / Twitter copies of the
 * title and description, so each page is its own entry for search engines
 * and link previews (not an echo of the home page).
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  /** Site-relative path, e.g. "/" or "/termos". */
  path: string;
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url,
      siteName: t("app.title"),
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
