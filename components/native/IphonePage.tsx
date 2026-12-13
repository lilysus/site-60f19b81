import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { siteStringsFor } from "../../lib/page-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { FaqList, Inline, SideTable, TableBlock, type SideAside } from "./PageBits";

type Props = { route: Route; content: PageContent; config: SiteConfig };
type Section = PageContent["sections"][number];
type Item = { title?: string; body?: string };

function itemsOf(section: Section): Item[] {
  const raw = (section as unknown as { items?: Array<Item | string> }).items ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

// The method sections walk a sequence of actions with plain titles, so their
// items read as numbered steps; the comparison section and the tool section
// (whose item titles already carry 第一步/第二步/第三步) read as cards instead.
const STEP_SECTIONS = new Set(["health-app", "alarm", "ics"]);

function dateLabel(iso?: string): { iso: string; label: string } | null {
  if (!iso) return null;
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return null;
  return { iso, label: `${year}年${Number(month)}月${Number(day)}日` };
}

export default function IphonePage({ route, content, config }: Props) {
  const strings = siteStringsFor(config.language);
  const faq = content.faq ?? [];
  const ctas = content.ctas ?? [];
  const updated = dateLabel(route.lastModified);

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/iphone/" />
      <main id="main">
        <article className="contact-article">
          <section className="page-head">
            <div className="wrap">
              <h1>{content.h1}</h1>
              <p className="lead">
                <Inline text={content.heroText} />
              </p>
              {ctas.length ? (
                <div className="cta-row">
                  {ctas.map((cta) => (
                    <a key={cta.href} className={"btn " + (cta.primary ? "btn-primary" : "btn-secondary")} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                </div>
              ) : null}
              {updated ? (
                <p className="updated-line">
                  {strings["site.updated"]}
                  <time dateTime={updated.iso}>{updated.label}</time>
                </p>
              ) : null}
            </div>
          </section>

          {content.sections.map((section) => {
            const items = itemsOf(section);
            const asSteps = STEP_SECTIONS.has(section.id);
            const table = (section as unknown as { table?: unknown }).table;
            const aside = (section as unknown as { aside?: SideAside }).aside;
            const body = (
              <>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                <p className="body">
                  <Inline text={section.body} />
                </p>
              </>
            );
            return (
              <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="wrap">
                  <div className="section-head">{body}</div>
                  {table ? (
                    <TableBlock table={table} strings={strings} />
                  ) : items.length ? (
                    aside ? (
                      <div className="intro-grid">
                        {asSteps ? (
                          <ol className="steps">
                            {items.map((item, index) => (
                              <li key={index}>
                                <strong>{item.title}</strong>
                                <Inline text={item.body} />
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <ul className="contact-cards">
                            {items.map((item, index) => (
                              <li key={index}>
                                {item.title ? <h3>{item.title}</h3> : null}
                                <p>
                                  <Inline text={item.body} />
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                        <SideTable aside={aside} />
                      </div>
                    ) : asSteps ? (
                      <ol className="steps">
                        {items.map((item, index) => (
                          <li key={index}>
                            <strong>{item.title}</strong>
                            <Inline text={item.body} />
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <ul className="contact-cards">
                        {items.map((item, index) => (
                          <li key={index}>
                            {item.title ? <h3>{item.title}</h3> : null}
                            <p>
                              <Inline text={item.body} />
                            </p>
                          </li>
                        ))}
                      </ul>
                    )
                  ) : null}
                </div>
              </section>
            );
          })}

          {faq.length ? (
            <section className="section" id="faq" aria-labelledby="faq-title">
              <div className="wrap">
                <div className="section-head">
                  <h2 id="faq-title">{strings["site.faqTitle"]}</h2>
                </div>
                <FaqList faq={faq} />
              </div>
            </section>
          ) : null}

          {ctas.length ? (
            <section className="section" aria-labelledby="iphone-final-title">
              <div className="wrap">
                <div className="final">
                  <h2 id="iphone-final-title">{strings["site.toolVerb"]}</h2>
                  <div className="cta-row final-cta">
                    {ctas.map((cta) => (
                      <a key={cta.href} className={"btn " + (cta.primary ? "btn-primary" : "btn-secondary")} href={cta.href}>
                        {cta.label}
                      </a>
                    ))}
                  </div>
                  <p className="related-line">
                    替家里老人设提醒的，看<a className="inline-link" href="/elderly/">老人提醒设置指南</a>。
                  </p>
                </div>
              </div>
            </section>
          ) : null}
        </article>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
