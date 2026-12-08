"use client"

import { useEffect, useRef, useState } from "react"

import Icon from "@modules/layout/components/icon"
import { BTN, CARD, CONTAINER } from "@modules/layout/site-map"
import { SUPPORT, SUPPORT_HOURS, type Audience } from "@modules/support/data"

// Hero search, the traveler/host switch, topics and answers of the Help Center
// (supportHero, supportAudience, supportTopics, supportFaq and supportScript in support.pug).
// Sections passed as children follow the answers inside the same container.

const AUDIENCES: Audience[] = ["traveler", "host"]

const matches = (qa: [string, string], q: string) =>
  !q || `${qa[0]} ${qa[1]}`.toLowerCase().includes(q)

export default function HelpBrowser({
  children,
}: {
  children?: React.ReactNode
}) {
  const [audience, setAudience] = useState<Audience>("traveler")
  const [query, setQuery] = useState("")
  const faqRef = useRef<HTMLDivElement>(null)
  const q = query.trim().toLowerCase()

  const topics = SUPPORT[audience].topics
  const anyMatch = topics.some((t) => t.faq.some((qa) => matches(qa, q)))

  const openFirst = (topicId: string) => {
    const first = document.querySelector<HTMLDetailsElement>(
      `#faq-${topicId} details`
    )
    if (first) first.open = true
  }

  // While searching, the matching answers (the only ones rendered) open
  useEffect(() => {
    if (!q) return
    faqRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[data-faq]")
      .forEach((d) => {
        d.open = true
      })
  }, [q, audience])

  // Hash links such as #faq-cancellations open the matching group for the right audience
  useEffect(() => {
    const id = window.location.hash.replace(/^#faq-/, "")
    const owner = AUDIENCES.find((a) =>
      SUPPORT[a].topics.some((t) => t.id === id)
    )
    if (!owner) return
    // Switch the audience first, then open and scroll once its answers have rendered
    let inner: ReturnType<typeof setTimeout>
    const outer = setTimeout(() => {
      setAudience(owner)
      inner = setTimeout(() => {
        openFirst(id)
        document.getElementById(`faq-${id}`)?.scrollIntoView()
      })
    })
    return () => {
      clearTimeout(outer)
      clearTimeout(inner)
    }
  }, [])

  return (
    <>
      <section className="bg-primary text-on-primary">
        <div
          className={`${CONTAINER} py-section md:py-section-lg flex flex-col items-center gap-gutter-lg text-center`}
        >
          <span className="text-label-md uppercase tracking-wider opacity-80">
            Support
          </span>
          <h1 className="text-display-lg-mobile md:text-display-lg text-balance">
            How can we help?
          </h1>
          <div className="relative w-full max-w-2xl">
            <label htmlFor="support-search" className="sr-only">
              Search answers
            </label>
            <Icon
              name="search"
              className="w-5 h-5 text-on-surface-variant absolute left-gutter-lg top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="support-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: refund, check-in, payouts…"
              autoComplete="off"
              className="w-full min-h-14 rounded-full bg-surface-lowest text-on-surface text-body-lg pl-12 pr-gutter-lg shadow-md placeholder:text-outline focus:outline-none focus:ring-4 focus:ring-on-primary/30"
            />
          </div>
          <p className="text-body-sm opacity-80">
            Answers are available any time. Our team: {SUPPORT_HOURS}.
          </p>
        </div>
      </section>
      <div className={`${CONTAINER} py-section flex flex-col gap-section`}>
        <section
          aria-labelledby="topics-title"
          className="flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <h2 id="topics-title" className="text-headline-md text-on-surface">
              Browse by topic
            </h2>
            <div
              role="group"
              aria-label="Show answers for"
              className="inline-flex p-1 rounded-full bg-surface-container"
            >
              {AUDIENCES.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={audience === key}
                  onClick={() => setAudience(key)}
                  className="min-h-10 px-gutter-lg rounded-full text-label-lg text-on-surface-variant aria-[pressed=true]:bg-surface-lowest aria-[pressed=true]:text-on-surface aria-[pressed=true]:shadow-sm transition-colors duration-state-change"
                >
                  For {SUPPORT[key].label.toLowerCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {topics.map((t) => (
              <a
                key={t.id}
                href={`#faq-${t.id}`}
                onClick={() => openFirst(t.id)}
                className={`${CARD} p-gutter-lg flex flex-col gap-gutter-sm hover:border-primary hover:shadow-sm transition-colors duration-state-change`}
              >
                <span className="w-11 h-11 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
                  <Icon name={t.icon} className="w-6 h-6" strokeWidth={1.75} />
                </span>
                <span className="text-title-md text-on-surface">{t.title}</span>
                <span className="text-body-sm text-on-surface-variant">
                  {t.text}
                </span>
                <span className="text-label-md text-primary mt-auto">
                  {t.faq.length} answers
                </span>
              </a>
            ))}
          </div>
        </section>
        <section
          aria-labelledby="faq-title"
          className="flex flex-col gap-gutter-lg"
        >
          <h2 id="faq-title" className="text-headline-md text-on-surface">
            Answers
          </h2>
          <div ref={faqRef} className="flex flex-col gap-gutter-xl">
            {topics.map((t) => {
              const shown = t.faq.filter((qa) => matches(qa, q))
              if (!shown.length) return null
              return (
                <section
                  key={t.id}
                  id={`faq-${t.id}`}
                  aria-labelledby={`faq-${t.id}-title`}
                  className="flex flex-col gap-gutter-sm scroll-mt-24"
                >
                  <h3
                    id={`faq-${t.id}-title`}
                    className="text-title-lg text-on-surface flex items-center gap-gutter-sm"
                  >
                    <Icon
                      name={t.icon}
                      className="w-5 h-5 text-primary"
                      strokeWidth={1.75}
                    />
                    {t.title}
                  </h3>
                  <div className={`${CARD} divide-y divide-outline-variant`}>
                    {shown.map((qa) => (
                      <details key={qa[0]} data-faq className="group/faq">
                        <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-title-sm text-on-surface hover:text-primary">
                          <span>{qa[0]}</span>
                          <Icon
                            name="chevronDown"
                            className="w-5 h-5 text-on-surface-variant shrink-0 group-open/faq:rotate-180 transition-transform"
                          />
                        </summary>
                        <p className="px-gutter-lg pb-gutter-lg -mt-gutter-xs text-body-md text-on-surface-variant text-pretty max-w-3xl">
                          {qa[1]}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )
            })}
            {!anyMatch && (
              <div
                className={`${CARD} p-gutter-xl flex flex-col items-center gap-gutter-sm text-center`}
              >
                <Icon
                  name="searchOff"
                  className="w-8 h-8 text-on-surface-variant"
                  strokeWidth={1.5}
                />
                <p className="text-title-md text-on-surface">
                  No answers match your search
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Try other words, or ask our team directly.
                </p>
                <a href="#contact" className={BTN.secondary}>
                  Contact support
                </a>
              </div>
            )}
          </div>
        </section>
        {children}
      </div>
    </>
  )
}
