import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { siteStringsFor } from "../../lib/page-strings";
import type { UiStrings } from "../../lib/ui-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import ContactForm from "./ContactForm";
import { Inline, UpdatedLine } from "./PageBits";

type Props = { route: Route; content: PageContent; config: SiteConfig };
type Section = PageContent["sections"][number];
type Item = { title?: string; body?: string };

function itemsOf(section: Section): Item[] {
  const raw = (section as unknown as { items?: Array<Item | string> }).items ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

function stepsOf(section: Section): Item[] {
  const raw = (section as unknown as { steps?: Array<Item | string> }).steps ?? [];
  return raw.map((item) => (typeof item === "string" ? { body: item } : item));
}

function Steps({ items, strings }: { items: Item[]; strings: UiStrings }) {
  return (
    <ol className="steps">
      {items.map((item, index) => (
        <li key={index}>
          <strong>{item.title ?? `${strings["site.step"]} ${index + 1}`}</strong>
          <Inline text={item.body} />
        </li>
      ))}
    </ol>
  );
}

export default function ContactPage({ content, config }: Props) {
  const strings = siteStringsFor(config.language);

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/contact/" />
      <main id="main">
        <article className="contact-article">
        <section className="page-head">
          <div className="wrap">
            <h1>{content.h1}</h1>
            <p className="lead"><Inline text={content.heroText} /></p>
            <UpdatedLine strings={strings} />
          </div>
        </section>

        <section className="section section-contact">
          <div className="wrap">
            <div className="contact-grid">
              <ContactForm strings={strings} />
              <aside className="aside-card">
                <h2>{strings["site.contactAsideTitle"]}</h2>
                <p>{strings["site.contactAsideBody"]}</p>
                <p className="muted">{strings["site.contactReplyNote"]}</p>
                <figure className="media">
                  <img
                    src="/images/contact-desk-writing.jpg"
                    alt="桌上摊开的笔记本和一支笔，旁边放着手机。"
                    loading="lazy"
                    width={940}
                    height={650}
                  />
                </figure>
              </aside>
            </div>
          </div>
        </section>

        {content.sections.map((section) => {
          const items = itemsOf(section);
          const steps = stepsOf(section);
          return (
            <section className="section contact-guide" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
              <div className={"wrap contact-split" + (items.length ? "" : " contact-split--single")}>
                <div className="contact-lead">
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  <p className="body">
                    <Inline text={section.body} />
                  </p>
                  {steps.length ? <Steps items={steps} strings={strings} /> : null}
                </div>
                {items.length ? (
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
                ) : null}
              </div>
            </section>
          );
        })}

        <section className="section" aria-labelledby="contact-final-title">
          <div className="wrap">
            <div className="final">
              <h2 id="contact-final-title">{strings["site.contactFinalTitle"]}</h2>
              <p>{strings["site.contactFinalBody"]}</p>
              <a className="btn btn-primary" href="/#tool">
                {strings["site.toolVerb"]}
              </a>
            </div>
          </div>
        </section>
        </article>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
