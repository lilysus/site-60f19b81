import type { ReactNode } from "react";
import type { UiStrings } from "../../lib/ui-strings";

// Inline copy from the content files carries [label](href) links; render them
// as anchors and leave every other character exactly as it is.
export function Inline({ text }: { text?: string }) {
  if (!text) return null;
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = re.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const href = match[2];
    const external = /^https?:\/\//i.test(href);
    nodes.push(
      <a
        key={key++}
        className="inline-link"
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

type TableLike = {
  columns?: string[];
  caption?: string;
  lastCheckedAt?: string;
  rows?: Array<{ cells?: string[]; sourceUrl?: string } | string[]>;
};

export function TableBlock({ table, strings }: { table: unknown; strings: UiStrings }) {
  const t = table as TableLike;
  const columns = t.columns ?? [];
  const rows = t.rows ?? [];
  const cellsOf = (row: { cells?: string[]; sourceUrl?: string } | string[]): string[] =>
    Array.isArray(row) ? row : row.cells ?? [];
  const source = rows
    .map((row) => (Array.isArray(row) ? undefined : row.sourceUrl))
    .find((href): href is string => Boolean(href));

  return (
    <figure className="table-block">
      <div className="table-wrap">
        <table>
          {t.caption ? <caption>{t.caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const cells = cellsOf(row);
              return (
                <tr key={rowIndex}>
                  {cells.map((cell, cellIndex) =>
                    cellIndex === 0 ? (
                      <th key={cellIndex} scope="row" data-label={columns[cellIndex]}>
                        <Inline text={cell} />
                      </th>
                    ) : (
                      <td key={cellIndex} data-label={columns[cellIndex]}>
                        <Inline text={cell} />
                      </td>
                    ),
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {t.lastCheckedAt ? (
        <figcaption className="checked-note">
          <span>
            {strings["site.tableChecked"]} <time dateTime={t.lastCheckedAt}>{t.lastCheckedAt}</time>
          </span>
          {source ? (
            <a className="inline-link" href={source} target="_blank" rel="noopener noreferrer">
              {strings["site.tableSource"]}
            </a>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

// The day the copy of the pages whose facts can go stale last changed: the two
// legal pages and the contact page print it so a reader can judge how current
// the retention, billing and reply promises are.
export const PAGE_UPDATED_ISO = "2026-12-03";

export function UpdatedLine({ strings }: { strings: UiStrings }) {
  const [year, month, day] = PAGE_UPDATED_ISO.split("-");
  return (
    <p className="updated-line">
      {strings["site.updated"]}
      <time dateTime={PAGE_UPDATED_ISO}>
        {year}年{Number(month)}月{Number(day)}日
      </time>
    </p>
  );
}

// A compact reference table set beside a page's or section's prose in
// .intro-grid: the boundary between plans (home FAQ), a method's quick facts
// (iPhone guide) or a worked example (pricing guide). Rows are [label, value].
export type SideAside = {
  caption?: string;
  rows?: string[][];
  linkHref?: string;
  linkLabel?: string;
};

export function SideTable({ aside }: { aside?: SideAside }) {
  if (!aside || !aside.rows?.length) return null;
  return (
    <aside className="intro-side">
      <table className="side-table">
        {aside.caption ? <caption>{aside.caption}</caption> : null}
        <tbody>
          {aside.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              <th scope="row">{row[0]}</th>
              <td>
                <Inline text={row[1] ?? ""} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {aside.linkHref ? (
        <a className="qlink" href={aside.linkHref}>
          {aside.linkLabel ?? aside.linkHref}
        </a>
      ) : null}
    </aside>
  );
}

export function FaqList({ faq }: { faq: Array<{ question: string; answer: string }> }) {
  if (!faq.length) return null;
  return (
    <div className="faq">
      {faq.map((item, index) => (
        <details className="faq-item" key={index}>
          <summary>{item.question}</summary>
          <div className="faq-answer">
            <Inline text={item.answer} />
          </div>
        </details>
      ))}
    </div>
  );
}
