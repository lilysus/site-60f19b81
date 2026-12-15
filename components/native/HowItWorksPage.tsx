import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { siteStringsFor } from "../../lib/page-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { FaqList, Inline } from "./PageBits";

type Props = { route: Route; content: PageContent; config: SiteConfig };
type Section = PageContent["sections"][number];
type Item = { title?: string; body?: string };

function itemsOf(section: Section): Item[] {
  const raw = (section as unknown as { items?: Array<Item | string> }).items ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

// Like /iphone/ and /elderly/: the section that walks the three delivery paths
// (路径一/二/三) reads as numbered steps; the do/don't, risk and edge-case
// sections read as cards.
const STEP_SECTIONS = new Set(["delivery"]);

function dateLabel(iso?: string): { iso: string; label: string } | null {
  if (!iso) return null;
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return null;
  return { iso, label: `${year}年${Number(month)}月${Number(day)}日` };
}

export default function HowItWorksPage({ route, content, config }: Props) {
  const strings = siteStringsFor(config.language);
  const faq = content.faq ?? [];
  const ctas = content.ctas ?? [];
  const updated = dateLabel(route.lastModified);

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/how-it-works/" />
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
            return (
              <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className={"wrap contact-split" + (items.length ? "" : " contact-split--single")}>
                  <div className="contact-lead">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <p className="body">
                      <Inline text={section.body} />
                    </p>
                  </div>
                  {items.length ? (
                    asSteps ? (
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
            <section className="section" aria-labelledby="hiw-final-title">
              <div className="wrap">
                <div className="final">
                  <h2 id="hiw-final-title">{strings["site.toolVerb"]}</h2>
                  <p className="body">
                    一步就够：打开<a className="inline-link" href="/#tool">首页的提醒工具</a>，填药名、剂量和每天吃药的时间，点「排好今天的药」，今天的表就按钟点排好——数据只留在你自己的手机里。
                  </p>
                  <div className="cta-row final-cta">
                    {ctas.map((cta) => (
                      <a key={cta.href} className={"btn " + (cta.primary ? "btn-primary" : "btn-secondary")} href={cta.href}>
                        {cta.label}
                      </a>
                    ))}
                  </div>
                  <p className="related-line">
                    按设备一步步设提醒的，看<a className="inline-link" href="/iphone/">iPhone 设置指南</a>；替家里老人设的，看
                    <a className="inline-link" href="/elderly/">老人提醒设置指南</a>；每天吃完怎么记的，看
                    <a className="inline-link" href="/record/">用药记录指南</a>。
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
