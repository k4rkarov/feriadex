import { legal, t } from "@feriadex/i18n";
import { LegalPage } from "../../features/legal/LegalPage";

export const metadata = { title: `${legal("privacy").title} · ${t("app.title")}` };

export default function PrivacyPage() {
  return <LegalPage doc="privacy" />;
}
