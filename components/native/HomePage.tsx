import { Fragment } from "react";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { siteStringsFor } from "../../lib/page-strings";
import type { UiStrings } from "../../lib/ui-strings";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { MedScheduleTool } from "./MedScheduleTool";
import { FaqList, Inline, SideTable, TableBlock, type SideAside } from "./PageBits";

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

const MEDIA: Record<string, { src: string; alt: string; caption: string }> = {
  "how-it-works": {
    src: "/images/section-calendar-phone.jpg",
    alt: "床头柜上亮着闹钟界面的手机，一只手正伸过去拿起它。",
    caption: "到点的那一下：手机自己的闹钟和页面里的提示可以一起用。",
  },
  limits: {
    src: "/images/section-caregiver-hands.jpg",
    alt: "一只手托着白色药瓶，另一只手掌心里放着几粒药片。",
    caption: "照着处方上的剂量，把每一次服药记下来；剂量怎么调，问医生。",
  },
  "who-runs-it": {
    src: "/images/section-paper-log.jpg",
    alt: "桌上摊着一周七天的纸质药盒和一支笔，旁边是一张手写的表格。",
    caption: "纸上的药盒和手写的表格，是很多人现在用的办法；这一页把它搬到屏幕上。",
  },
};

function MediaFigure({ id }: { id: string }) {
  const media = MEDIA[id];
  if (!media) return null;
  return (
    <figure className="media">
      <img src={media.src} alt={media.alt} loading="lazy" width={940} height={650} />
      <figcaption>{media.caption}</figcaption>
    </figure>
  );
}

function HomeSection({
  section,
  strings,
  isLast,
  ctaLabel,
}: {
  section: Section;
  strings: UiStrings;
  isLast: boolean;
  ctaLabel: string;
}) {
  const items = itemsOf(section);
  const steps = stepsOf(section);
  const table = (section as unknown as { table?: unknown }).table;

  if (isLast) {
    return (
      <section className="section" id={section.id} aria-labelledby={`${section.id}-title`}>
        <div className="wrap">
          <div className="final">
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            <p>
              <Inline text={section.body} />
            </p>
            <a className="btn btn-primary" href="#tool">
              {strings["tool.ctaClosing"]}
            </a>
          </div>
        </div>
      </section>
    );
  }

  if (section.id === "tool") {
    return (
      <section className="section" id={`${section.id}-details`} aria-labelledby={`${section.id}-details-title`}>
        <div className="wrap">
          <div className="section-head">
            <h2 id={`${section.id}-details-title`}>{section.title}</h2>
            <p className="body">
              <Inline text={section.body} />
            </p>
          </div>
          <div className="facts">
            {items.map((item, index) => (
              <div className="fact" key={index}>
                <h3>{item.title}</h3>
                <p>
                  <Inline text={item.body} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const hasMedia = Boolean(MEDIA[section.id]);
  return (
    <section className="section" id={section.id} aria-labelledby={`${section.id}-title`}>
      <div className="wrap">
        <div className={hasMedia ? `split ${section.id === "limits" ? "split-reverse" : ""}` : undefined}>
          <div>
            <div className="section-head">
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              <p className="body">
                <Inline text={section.body} />
              </p>
            </div>
            <div className="fact-list">
              {items.map((item, index) => (
                <div key={index}>
                  {item.title ? <h3>{item.title}</h3> : null}
                  <p>
                    <Inline text={item.body} />
                  </p>
                </div>
              ))}
            </div>
            {steps.length ? (
              <ol className="steps">
                {steps.map((step, index) => (
                  <li key={index}>
                    {step.title ? <strong>{step.title}</strong> : null}
                    <Inline text={step.body} />
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
          {hasMedia ? <MediaFigure id={section.id} /> : null}
        </div>
        {table ? <TableBlock table={table} strings={strings} /> : null}
      </div>
    </section>
  );
}

export default function HomePage({ content, config }: Props) {
  const strings = siteStringsFor(config.language);
  const sections = content.sections;
  const faq = content.faq ?? [];
  const faqAside = (content as unknown as { faqAside?: SideAside }).faqAside;
  const ctas = content.ctas ?? [];
  const toTool = ctas[0];
  const toPricing = ctas.find((cta) => cta.href === "/pricing/");
  const ctaLabel = toTool?.label ?? strings["site.toolVerb"];
  const lastIndex = sections.length - 1;

  return (
    <>
      <SiteHeader config={config} strings={strings} currentPath="/" />
      <main id="main">
                <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>{content.h1}</h1>
              <p className="lead">{strings["site.homeLede"]}</p>
              <figure className="hero-media">
                <img
                  src="/images/hero-pill-organizer.jpg"
                  alt="一只分格药盒里按星期排好的药片，旁边是一杯水和一张写着时间的用药纸条"
                  width={940}
                  height={529}
                  loading="eager"
                />
              </figure>
            </div>
            <div className="hero-tool" id="tool">
              <MedScheduleTool strings={strings} heading={strings["tool.formTitle"]} />
            </div>
          </div>
        </section>

        {content.heroText ? (
          <section className="section section-intro">
            <div className="wrap intro-grid">
              <p className="lead">
                <Inline text={content.heroText} />
              </p>
              <aside className="intro-side" aria-label={strings["site.planAsideTitle"]}>
                <p>{strings["tool.upgradeLine"]}</p>
                <a className="qlink" href={toPricing?.href ?? "/pricing/"}>
                  {toPricing?.label ?? strings["tool.upgradeLink"]}
                </a>
              </aside>
            </div>
          </section>
        ) : null}

        {sections.map((section, index) => {
          if (index !== lastIndex) {
            return (
              <HomeSection
                key={section.id}
                section={section}
                strings={strings}
                isLast={false}
                ctaLabel={ctaLabel}
              />
            );
          }
          return (
            <Fragment key={`tail-${section.id}`}>
              {faq.length ? (
                <section className="section" id="faq" aria-labelledby="faq-title">
                  <div className="wrap">
                    <div className="section-head">
                      <h2 id="faq-title">{strings["site.faqTitle"]}</h2>
                    </div>
                    <div className="intro-grid">
                      <FaqList faq={faq} />
                      <SideTable aside={faqAside} />
                    </div>
                  </div>
                </section>
              ) : null}
              <HomeSection section={section} strings={strings} isLast ctaLabel={ctaLabel} />
            </Fragment>
          );
        })}
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
