import { legal, t } from "@feriadex/i18n";
import { pageMetadata } from "../../lib/seo";
import { LegalPage } from "../../features/legal/LegalPage";

export const metadata = pageMetadata({
  title: `${legal("privacy").title} · ${t("app.title")}`,
  description: t("meta.privacyDescription"),
  path: "/politica-privacidade",
});

export default function PrivacyPage() {
  return <LegalPage doc="privacy" />;
}
