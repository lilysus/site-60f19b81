"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { fill, type UiStrings } from "../../lib/ui-strings";
import { reportPageView } from "../../lib/events";
import { SiteEvents } from "../SiteEvents";
import type { SiteConfig } from "../../lib/site-config";

type HeaderProps = {
  config: SiteConfig;
  strings: UiStrings;
  currentPath: string;
};

function Brand({ config }: { config: SiteConfig }) {
  return (
    <a className="brand" href="/" aria-label={config.brandName}>
      <img
        className="brand-logo"
        src={config.brandLogo || "/brand/logo.svg"}
        alt=""
        width={28}
        height={28}
      />
      <span className="brand-name">{config.brandName}</span>
    </a>
  );
}

export function SiteHeader({ config, strings, currentPath }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = pathname || currentPath;
  const nav = config.nav ?? [];

  useEffect(() => {
    reportPageView(current);
  }, [current]);

  return (
    <>
      {/* The measurement kit's watcher (page_view, task steps, export, the selling funnel's
          paywall_shown / cta_click): Layout's Header/Footer never mount on a native page, so
          SiteChrome mounts it here instead. It self-guards, and its page_view is deduped
          against reportPageView above (the kit's trackSeen drops its own when ours went out). */}
      <SiteEvents />
      <a className="skip" href="#main">
        {strings["nav.skip"]}
      </a>
      <header className="site-head">
        <div className="wrap head-inner">
          <Brand config={config} />
          <nav className="head-nav" aria-label={strings["nav.aria"]}>
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.href === current ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="head-actions">
            <a className="btn btn-secondary btn-sm btn-head" href="/#tool">
              {strings["nav.openTool"]}
            </a>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={open}
              aria-controls="phone-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="menu-glyph" aria-hidden="true">
                {open ? "×" : "☰"}
              </span>
              <span className="menu-word">{open ? strings["nav.close"] : strings["nav.menu"]}</span>
            </button>
          </div>
        </div>
        <div className="phone-panel" id="phone-menu" hidden={!open}>
          <nav className="phone-nav wrap" aria-label={strings["nav.aria"]}>
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.href === current ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a href="/#tool" onClick={() => setOpen(false)}>
              {strings["nav.openTool"]}
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config, strings }: { config: SiteConfig; strings: UiStrings }) {
  const groups = config.footerGroups ?? [];
  const year = new Date().getFullYear();

  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <Brand config={config} />
          <p className="foot-note">{config.footerNote || strings["foot.brandNote"]}</p>
          <p className="foot-small">{fill(strings["foot.copy"], { year })}</p>
          <a className="foot-shipsite" href="https://shipsite.ai/" rel="noopener">
            {strings["foot.builtWith"]}
          </a>
        </div>
        {groups.map((group) => (
          <div className="foot-col foot-group" key={group.title}>
            <h2 className="foot-title">{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
