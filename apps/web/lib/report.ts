import { t } from "@feriadex/i18n";
import { REPO_URL } from "./site";

/** Prefilled GitHub issue for a wrong/missing municipal holiday in `place`. */
export function holidayReportUrl(place: string): string {
  const p = new URLSearchParams({
    title: `${t("report.issueTitle")} ${place}`,
    body: `${place}\n\n${t("report.issueBody")}\n\n`,
    labels: "feriados",
  });
  return `${REPO_URL}/issues/new?${p.toString()}`;
}
