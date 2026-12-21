import { legal, t } from "@feriadex/i18n";
import { pageMetadata } from "../../lib/seo";
import { LegalPage } from "../../features/legal/LegalPage";

export const metadata = pageMetadata({
  title: `${legal("terms").title} · ${t("app.title")}`,
  description: t("meta.termsDescription"),
  path: "/termos",
});

export default function TermsPage() {
  return <LegalPage doc="terms" />;
}
