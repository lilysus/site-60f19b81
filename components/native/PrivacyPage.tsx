import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { siteStringsFor } from "../../lib/page-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { Inline, TableBlock, UpdatedLine } from "./PageBits";

type Props = { route: Route; content: PageContent; config: SiteConfig };
type Section = PageContent["sections"][number];
type Item = { title?: string; body?: string };

function itemsOf(section: Section): Item[] {
  const raw = (section as unknown as { items?: Array<Item | string> }).items ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

export default function PrivacyPage({ content, config }: Props) {
  const strings = siteStringsFor(config.language);
  const sections = content.sections;

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/privacy/" />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <h1>{content.h1}</h1>
            <p className="lead"><Inline text={content.heroText} /></p>
            <UpdatedLine strings={strings} />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="doc-layout">
              <nav className="doc-index" aria-label={strings["site.docToc"]}>
                <h2>{strings["site.docToc"]}</h2>
                {sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
              <article className="doc-body">
                {sections.map((section) => {
                  const items = itemsOf(section);
                  const table = (section as unknown as { table?: unknown }).table;
                  return (
                    <section id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                      <h2 id={`${section.id}-title`}>{section.title}</h2>
                      {section.body ? (
                        <p>
                          <Inline text={section.body} />
                        </p>
                      ) : null}
                      {items.map((item, index) => (
                        <div className="doc-item" key={index}>
                          {item.title ? <h3>{item.title}</h3> : null}
                          <p>
                            <Inline text={item.body} />
                          </p>
                        </div>
                      ))}
                      {table ? <TableBlock table={table} strings={strings} /> : null}
                    </section>
                  );
                })}
                <div className="doc-foot">
                  <a className="qlink" href="/#tool">
                    {strings["site.docBack"]}
                  </a>
                  <a className="qlink" href="/contact/">
                    {strings["site.docContact"]}
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
