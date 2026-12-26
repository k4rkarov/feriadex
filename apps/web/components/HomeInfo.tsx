import { t } from "@feriadex/i18n";
import { SITE_URL } from "../lib/site";
import { JsonLd } from "./JsonLd";
import { HashScroll } from "./HashScroll";
import s from "./HomeInfo.module.css";

const FAQ = [
  ["faq.q1", "faq.a1"],
  ["faq.q2", "faq.a2"],
  ["faq.q3", "faq.a3"],
  ["faq.q4", "faq.a4"],
  ["faq.q6", "faq.a6"],
  ["faq.q7", "faq.a7"],
  ["faq.q5", "faq.a5"],
] as const;

/**
 * Crawlable copy under the planner: what it does + FAQ (rendered in the
 * static HTML), mirrored as WebApplication + FAQPage structured data.
 */
export function HomeInfo() {
  return (
    <section className={s.info} aria-labelledby="info-title">
      <h2 id="info-title" className={s.h2}>
        {t("info.title")}
      </h2>
      <p className={s.lead}>{t("info.lead")}</p>
      <h2 id="faq" className={s.h2}>
        {t("info.faqTitle")}
      </h2>
      <HashScroll id="faq" />
      <div className={s.faq}>
        {FAQ.map(([q, a]) => (
          <details key={q} className={s.item}>
            <summary className={s.q}>{t(q)}</summary>
            <p className={s.a}>{t(a)}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: t("app.title"),
              url: SITE_URL,
              description: t("meta.description"),
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Any",
              inLanguage: "pt-BR",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map(([q, a]) => ({
                "@type": "Question",
                name: t(q),
                acceptedAnswer: { "@type": "Answer", text: t(a) },
              })),
            },
          ],
        }}
      />
    </section>
  );
}
