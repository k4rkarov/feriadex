import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

export const dynamic = "force-static";

// Build time = last deploy: every page is regenerated on each build.
const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: BUILT, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/politica-privacidade`, lastModified: BUILT, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/termos`, lastModified: BUILT, changeFrequency: "yearly", priority: 0.3 },
  ];
}
