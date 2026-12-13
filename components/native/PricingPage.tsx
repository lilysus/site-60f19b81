import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { siteStringsFor } from "../../lib/page-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import PricingPlans from "./PricingPlans";
import { FaqList, Inline, SideTable, TableBlock, type SideAside } from "./PageBits";

type Props = { route: Route; content: PageContent; config: SiteConfig };
type Section = PageContent["sections"][number];
type Item = { title?: string; body?: string };

function itemsOf(section: Section): Item[] {
  const raw = (section as unknown as { items?: Array<Item | string> }).items ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

export default function PricingPage({ content, config }: Props) {
  const strings = siteStringsFor(config.language);
  const sections = content.sections;
  const faq = content.faq ?? [];
  const ctas = content.ctas ?? [];
  const freeCta = ctas[0] ?? { label: strings["site.toolVerb"], href: "/" };
  const labels: Record<string, string> = {};
  for (const cta of ctas) {
    const product = (cta as unknown as { product?: string }).product;
    if (product) labels[product] = cta.label;
  }

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/pricing/" />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <h1>{content.h1}</h1>
            <p className="lead"><Inline text={content.heroText} /></p>
            <p className="trust-line">
              {strings["site.pricingTrust"]}{" "}
              <a className="inline-link" href="/terms/">
                {strings["site.pricingTrustLink"]}
              </a>
            </p>
          </div>
        </section>

        {sections.map((section) => {
          const items = itemsOf(section);
          const table = (section as unknown as { table?: unknown }).table;

          if (section.id === "plans") {
            return (
              <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="wrap">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <p className="body">
                      <Inline text={section.body} />
                    </p>
                  </div>
                  <PricingPlans strings={strings} freeCta={freeCta} labels={labels} />
                  <div className="plan-notes">
                    {items.map((item, index) => (
                      <div key={index}>
                        {item.title ? <h3>{item.title}</h3> : null}
                        <p>
                          <Inline text={item.body} />
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="plan-manage">{strings["billing.paused"]}</p>
                </div>
              </section>
            );
          }

          if (table) {
            return (
              <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="wrap">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <p className="body">
                      <Inline text={section.body} />
                    </p>
                  </div>
                  <TableBlock table={table} strings={strings} />
                </div>
              </section>
            );
          }

          if (section.id === "free-guide") {
            return (
              <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="wrap">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <p className="body">
                      <Inline text={section.body} />
                    </p>
                  </div>
                  <div className="intro-grid">
                    <ol className="steps">
                      {items.map((item, index) => (
                        <li key={index}>
                          {item.title ? <strong>{item.title}</strong> : null}
                          <Inline text={item.body} />
                        </li>
                      ))}
                    </ol>
                    <SideTable aside={(section as unknown as { aside?: SideAside }).aside} />
                  </div>
                </div>
              </section>
            );
          }

          return (
            <section className="section" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
              <div className="wrap">
                <div className="section-head">
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  <p className="body">
                    <Inline text={section.body} />
                  </p>
                </div>
                {section.id === "faq" ? <FaqList faq={faq} /> : null}
              </div>
            </section>
          );
        })}

        <section className="section" aria-labelledby="pricing-final-title">
          <div className="wrap">
            <div className="final">
              <h2 id="pricing-final-title">{strings["site.pricingFinalTitle"]}</h2>
              <p>{strings["site.pricingFinalBody"]}</p>
              <p className="plan-manage">
                用 iPhone？<a className="inline-link" href="/iphone/">iPhone 吃药提醒怎么设置：健康 App、闹钟与本站工具</a> 里有逐步的设置步骤和三种方法的对比。
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
