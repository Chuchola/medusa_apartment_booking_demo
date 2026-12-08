import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BADGE, BTN, CARD, CONTAINER, EYEBROW, ROUTES } from "@modules/layout/site-map"
import PolicyToc from "@modules/policies/components/policy-toc"
import {
  POLICY_DOCS,
  POLICY_RELATED,
  STAY_LINE,
  type PolicyBlock,
  type PolicyKey,
} from "@modules/policies/docs"

// Policy and guide pages linked from the footer, ported from design/pug/components/policy/policy.pug:
// a header band, an "On this page" list that follows the scroll, the article built from content
// blocks, related pages and a way to get support.

const CALLOUT_TONE = {
  info: "bg-primary-subtle text-primary",
  warning: "bg-secondary-container text-secondary-on-container",
}

const BAR_TONE = {
  full: "bg-success text-on-primary",
  half: "bg-accent text-on-primary",
  none: "bg-surface-container text-on-surface-variant",
}

function Block({ block: b }: { block: PolicyBlock }) {
  if ("p" in b) {
    return (
      <p className="text-body-md text-on-surface leading-relaxed text-pretty">
        {b.p}
      </p>
    )
  }

  if ("list" in b) {
    return (
      <ul className="flex flex-col gap-gutter-sm pl-gutter-lg list-disc marker:text-primary text-body-md text-on-surface">
        {b.list.map((item) => (
          <li key={item} className="pl-gutter-xs text-pretty">
            {item}
          </li>
        ))}
      </ul>
    )
  }

  if ("checklist" in b) {
    return (
      <ul className={`${CARD} divide-y divide-outline-variant`}>
        {b.checklist.map((item) => (
          <li
            key={item}
            className="flex items-start gap-gutter-md px-gutter-lg py-gutter-md text-body-md text-on-surface"
          >
            <span className="w-6 h-6 rounded-full bg-success-soft text-success inline-flex items-center justify-center shrink-0">
              <Icon name="check" className="w-4 h-4" />
            </span>
            <span className="text-pretty">{item}</span>
          </li>
        ))}
      </ul>
    )
  }

  if ("steps" in b) {
    return (
      <ol className="flex flex-col gap-gutter-md">
        {b.steps.map(([title, text], i) => (
          <li key={title} className="flex items-start gap-gutter-md">
            <span className="w-8 h-8 rounded-full bg-primary text-on-primary text-label-lg inline-flex items-center justify-center shrink-0 tabular-nums">
              {i + 1}
            </span>
            <div className="flex flex-col gap-0.5 pt-1">
              <p className="text-title-sm text-on-surface">{title}</p>
              <p className="text-body-md text-on-surface-variant text-pretty">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    )
  }

  if ("callout" in b) {
    const c = b.callout
    return (
      <div
        className={`rounded-md p-gutter-lg flex items-start gap-gutter-md ${CALLOUT_TONE[c.tone]}`}
      >
        <Icon name={c.icon} className="w-6 h-6 shrink-0" strokeWidth={1.75} />
        <div className="flex flex-col gap-gutter-xs">
          <p className="text-title-sm">{c.title}</p>
          <p className="text-body-md text-on-surface text-pretty">{c.text}</p>
        </div>
      </div>
    )
  }

  if ("table" in b) {
    const t = b.table
    return (
      <>
        {/* Table from tablet up; stacked cards on phones */}
        <div className={`hidden md:block ${CARD} overflow-hidden`}>
          <table className="w-full text-left">
            <thead className="bg-surface-low">
              <tr>
                {t.head.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-gutter-lg py-gutter-md text-label-md text-on-surface-variant"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {t.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, j) =>
                    j === 0 ? (
                      <th
                        key={j}
                        scope="row"
                        className="px-gutter-lg py-gutter-md text-title-sm text-on-surface align-top"
                      >
                        {cell}
                      </th>
                    ) : (
                      <td
                        key={j}
                        className="px-gutter-lg py-gutter-md text-body-sm text-on-surface-variant align-top"
                      >
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="md:hidden flex flex-col gap-gutter-sm">
          {t.rows.map((row) => (
            <li
              key={row[0]}
              className={`${CARD} p-gutter-md flex flex-col gap-gutter-sm`}
            >
              <p className="text-title-sm text-on-surface">{row[0]}</p>
              <dl className="flex flex-col gap-gutter-xs">
                {row.slice(1).map((cell, j) => (
                  <div key={j}>
                    <dt className="text-label-sm text-on-surface-variant">
                      {t.head[j + 1]}
                    </dt>
                    <dd className="text-body-sm text-on-surface">{cell}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </>
    )
  }

  if ("cards" in b) {
    return (
      <div
        className={`grid grid-cols-1 gap-gutter-md ${
          b.cards.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        {b.cards.map((c) => (
          <div
            key={c.title}
            className={`${CARD} p-gutter-lg flex flex-col gap-gutter-sm`}
          >
            <span className="w-10 h-10 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
              <Icon name={c.icon} className="w-5 h-5" strokeWidth={1.75} />
            </span>
            <p className="text-title-md text-on-surface">{c.title}</p>
            <p className="text-body-sm text-on-surface-variant text-pretty">
              {c.text}
            </p>
          </div>
        ))}
      </div>
    )
  }

  if ("split" in b) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        {b.split.map((col) => (
          <div
            key={col.title}
            className={`${CARD} p-gutter-lg flex flex-col gap-gutter-md`}
          >
            <p className="text-title-md text-on-surface">{col.title}</p>
            <ul className="flex flex-col gap-gutter-sm">
              {col.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-gutter-sm text-body-md text-on-surface"
                >
                  {col.tone === "yes" ? (
                    <span className="w-5 h-5 mt-0.5 rounded-full bg-success-soft text-success inline-flex items-center justify-center shrink-0">
                      <Icon name="check" className="w-3.5 h-3.5" strokeWidth={2.25} />
                    </span>
                  ) : (
                    <span className="w-5 h-5 mt-0.5 rounded-full bg-surface-container text-on-surface-variant inline-flex items-center justify-center shrink-0">
                      <Icon name="x" className="w-3.5 h-3.5" strokeWidth={2.25} />
                    </span>
                  )}
                  <span className="text-pretty">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }

  if ("timeline" in b) {
    return (
      <ul className="flex flex-col gap-gutter-md">
        {b.timeline.map((p) => (
          <li
            key={p.label}
            className={`${CARD} p-gutter-lg flex flex-col gap-gutter-md`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-gutter-md gap-y-gutter-xs">
              <p className="text-title-md text-on-surface">{p.label}</p>
              <p className="text-body-sm text-on-surface-variant">{p.text}</p>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div
                className="flex h-8 rounded-sm overflow-hidden"
                aria-hidden="true"
              >
                {p.parts.map(([share, tone, label]) => (
                  <span
                    key={label}
                    className={`flex items-center px-gutter-sm text-label-sm whitespace-nowrap overflow-hidden ${BAR_TONE[tone]}`}
                    style={{ width: `${share}%` }}
                  >
                    {label}
                  </span>
                ))}
              </div>
              {/* Phones: the marks in a row, as a positioned middle mark can run into "Check-in" */}
              <div className="flex sm:hidden justify-between gap-gutter-sm text-label-sm text-on-surface-variant">
                {p.marks.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
              <div className="relative h-4 hidden sm:block text-label-sm text-on-surface-variant">
                <span className="absolute left-0">{p.marks[0]}</span>
                <span
                  className="absolute -translate-x-1/2 whitespace-nowrap"
                  style={{ left: `${p.parts[0][0]}%` }}
                >
                  {p.marks[1]}
                </span>
                <span className="absolute right-0">{p.marks[2]}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-wrap gap-gutter-lg">
      {b.links.map(([label, href]) => (
        <LocalizedClientLink key={label} href={href} className={BTN.link}>
          <span>{label}</span>
          <Icon name="arrowRight" className="w-4 h-4" />
        </LocalizedClientLink>
      ))}
    </div>
  )
}

function Related({ docKey }: { docKey: PolicyKey }) {
  return (
    <section aria-labelledby="related-title" className="flex flex-col gap-gutter-md">
      <h2 id="related-title" className="text-title-lg text-on-surface">
        Related
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        {POLICY_RELATED[docKey].map((k) => {
          const r = POLICY_DOCS[k]
          return (
            <LocalizedClientLink
              key={k}
              href={r.href}
              className={`${CARD} p-gutter-lg flex flex-col gap-gutter-sm hover:border-primary hover:shadow-sm transition-colors duration-state-change`}
            >
              <span className="w-10 h-10 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
                <Icon name={r.icon} className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                {r.eyebrow}
              </span>
              <span className="text-title-sm text-on-surface">{r.title}</span>
              <span className="text-label-md text-primary mt-auto inline-flex items-center gap-gutter-xs">
                Read
                <Icon name="arrowRight" className="w-4 h-4" />
              </span>
            </LocalizedClientLink>
          )
        })}
      </div>
    </section>
  )
}

function Help() {
  return (
    <div
      className={`${CARD} p-gutter-lg md:p-gutter-xl flex flex-col sm:flex-row sm:items-center gap-gutter-lg`}
    >
      <span className="w-12 h-12 rounded-full bg-primary-subtle text-primary inline-flex items-center justify-center shrink-0">
        <Icon name="chat" className="w-6 h-6" strokeWidth={1.75} />
      </span>
      <div className="flex-1 flex flex-col gap-gutter-xs">
        <p className="text-title-md text-on-surface">Still have questions?</p>
        <p className="text-body-sm text-on-surface-variant">
          Search the Help Center or write to our team. During a stay, call{" "}
          {STAY_LINE}.
        </p>
      </div>
      <div className="flex flex-wrap gap-gutter-sm">
        <LocalizedClientLink href={ROUTES.support} className={BTN.secondary}>
          Help Center
        </LocalizedClientLink>
        <LocalizedClientLink href={ROUTES.contact} className={BTN.primary}>
          Contact us
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default function PolicyDocPage({ docKey }: { docKey: PolicyKey }) {
  const d = POLICY_DOCS[docKey]
  const toc = d.sections.map(({ id, title }) => ({ id, title }))

  return (
    <div data-testid="policy-page">
      <section className="bg-surface-low border-b border-outline-variant">
        <div className={`${CONTAINER} py-section flex flex-col gap-gutter-md`}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-gutter-xs text-label-md text-on-surface-variant">
              <li>
                <LocalizedClientLink href={ROUTES.support} className="hover:text-primary">
                  Help Center
                </LocalizedClientLink>
              </li>
              <li aria-hidden="true">
                <Icon name="chevronRight" className="w-3.5 h-3.5" />
              </li>
              <li>
                <span aria-current="page" className="text-on-surface">
                  {d.title}
                </span>
              </li>
            </ol>
          </nav>
          <span className={EYEBROW}>{d.eyebrow}</span>
          <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            {d.title}
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-3xl text-pretty">
            {d.intro}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md text-body-sm text-on-surface-variant">
            <span className={`${BADGE.base} ${BADGE.info}`}>{d.audience}</span>
            <span>Last updated {d.updated}</span>
          </div>
        </div>
      </section>
      <div
        className={`${CONTAINER} py-section grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)] gap-gutter-xl lg:gap-section items-start`}
      >
        {/* Contents: collapsible on phones and tablets, a sticky list beside the article on desktop */}
        <details className={`lg:hidden ${CARD} group/toc`}>
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between min-h-12 px-gutter-lg text-title-sm text-on-surface">
            <span>On this page</span>
            <Icon
              name="chevronDown"
              className="w-5 h-5 text-on-surface-variant group-open/toc:rotate-180 transition-transform"
            />
          </summary>
          <nav
            aria-label="On this page"
            className="px-gutter-lg pb-gutter-md border-l border-outline-variant ml-gutter-lg"
          >
            <PolicyToc sections={toc} />
          </nav>
        </details>
        <nav
          aria-label="On this page"
          className="hidden lg:flex flex-col gap-gutter-sm sticky top-24"
        >
          <p className="text-label-md uppercase tracking-wider text-on-surface-variant">
            On this page
          </p>
          <div className="border-l border-outline-variant">
            <PolicyToc sections={toc} />
          </div>
        </nav>
        <div className="flex flex-col gap-section min-w-0 max-w-3xl">
          <article className="flex flex-col gap-section">
            {d.sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                aria-labelledby={`${s.id}-title`}
                className="scroll-mt-24 flex flex-col gap-gutter-md"
              >
                <h2 id={`${s.id}-title`} className="text-headline-md text-on-surface">
                  {s.title}
                </h2>
                {s.blocks.map((b, i) => (
                  <Block key={i} block={b} />
                ))}
              </section>
            ))}
          </article>
          <Related docKey={docKey} />
          <Help />
        </div>
      </div>
    </div>
  )
}
