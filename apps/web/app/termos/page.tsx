import { legal, t } from "@feriadex/i18n";
import { LegalPage } from "../../features/legal/LegalPage";

export const metadata = { title: `${legal("terms").title} · ${t("app.title")}` };

export default function TermsPage() {
  return <LegalPage doc="terms" />;
}
