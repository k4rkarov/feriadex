import { legal, t } from "@feriadex/i18n";
import { asset } from "../../lib/asset";
import { REPO_URL } from "../../lib/site";
import s from "./LegalPage.module.css";

const ISSUES_URL = `${REPO_URL}/issues`;

/** Text with `{repo}` / `{issues}` placeholders turned into links. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\{repo\}|\{issues\})/);
  return (
    <>
      {parts.map((p, i) =>
        p === "{repo}" || p === "{issues}" ? (
          <a key={i} className={s.link} href={p === "{repo}" ? REPO_URL : ISSUES_URL} target="_blank" rel="noopener noreferrer">
            {p === "{repo}" ? REPO_URL.replace("https://", "") : `${REPO_URL.replace("https://", "")}/issues`}
          </a>
        ) : (
          p
        ),
      )}
    </>
  );
}

/** Paragraphs in order; consecutive "• " lines grouped into one list. */
function blocks(body: string[]): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const line of body) {
    if (!line.startsWith("• ")) out.push(line);
    else if (Array.isArray(out[out.length - 1])) (out[out.length - 1] as string[]).push(line.slice(2));
    else out.push([line.slice(2)]);
  }
  return out;
}

/** A legal page (privacy policy / terms of use) from the i18n legal content. */
export function LegalPage({ doc }: { doc: "privacy" | "terms" }) {
  const d = legal(doc);
  return (
    <article className={s.page}>
      <h1 className={s.title}>{d.title}</h1>
      <p className={s.updated}>{d.updated}</p>
      {d.sections.map((sec) => (
        <section key={sec.title} className={s.section}>
          <h2 className={s.h2}>{sec.title}</h2>
          {blocks(sec.body).map((b, i) =>
            Array.isArray(b) ? (
              <ul key={i} className={s.list}>
                {b.map((item) => (
                  <li key={item}>
                    <Rich text={item} />
                  </li>
                ))}
              </ul>
            ) : (
              <p key={i} className={s.p}>
                <Rich text={b} />
              </p>
            ),
          )}
        </section>
      ))}
      <p className={s.back}>
        <a className={s.link} href={asset("/")}>
          ← {t("app.title")}
        </a>
      </p>
    </article>
  );
}
