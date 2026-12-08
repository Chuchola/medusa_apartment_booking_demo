import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BTN, CARD, ROUTES } from "@modules/layout/site-map"
import { POLICY_DOCS, type PolicyKey } from "@modules/policies/docs"
import ContactForm from "@modules/support/components/contact-form"
import HelpBrowser from "@modules/support/components/help-browser"
import { CONTACT_WAYS, SUPPORT_HOURS } from "@modules/support/data"

// Help Center, ported from design/pug/pages/18_support_page.pug

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: "Help Center",
  description:
    "Answers for travelers and hosts on bookings, refunds, check-in and payouts, and ways to reach the bookiland team.",
}

const POLICY_KEYS: PolicyKey[] = [
  "cancellation",
  "trust",
  "hostStandards",
  "hostProtection",
  "sustainability",
  "privacy",
  "terms",
]

const POLICY_CARD = `${CARD} p-gutter-md h-full flex items-center gap-gutter-md hover:border-primary transition-colors duration-state-change`

function PolicyCard({
  href,
  icon,
  title,
  audience,
}: {
  href: string
  icon: React.ComponentProps<typeof Icon>["name"]
  title: string
  audience: string
}) {
  return (
    <li>
      <LocalizedClientLink href={href} className={POLICY_CARD}>
        <span className="w-10 h-10 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center shrink-0">
          <Icon name={icon} className="w-5 h-5" strokeWidth={1.75} />
        </span>
        <span className="flex-1 min-w-0 flex flex-col">
          <span className="text-title-sm text-on-surface">{title}</span>
          <span className="text-body-sm text-on-surface-variant">{audience}</span>
        </span>
      </LocalizedClientLink>
    </li>
  )
}

export default function HelpPage() {
  return (
    <HelpBrowser>
      <section aria-labelledby="policies-title" className="flex flex-col gap-gutter-lg">
        <h2 id="policies-title" className="text-headline-md text-on-surface">
          Policies & guides
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {POLICY_KEYS.map((k) => {
            const d = POLICY_DOCS[k]
            return (
              <PolicyCard
                key={k}
                href={d.href}
                icon={d.icon}
                title={d.title}
                audience={d.audience}
              />
            )
          })}
          <PolicyCard
            href={ROUTES.hosting}
            icon="home"
            title="List your cabin"
            audience="For future hosts"
          />
        </ul>
      </section>
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="flex flex-col gap-gutter-lg scroll-mt-24"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h2 id="contact-title" className="text-headline-md text-on-surface">
            Still need help?
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Real people, {SUPPORT_HOURS.toLowerCase()}. During a stay, the stay
            line answers around the clock.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-gutter-xl items-start">
          <div className="flex flex-col gap-gutter-md">
            {CONTACT_WAYS.map((c) => {
              const action = (
                <>
                  <span>{c.action}</span>
                  <Icon name="arrowRight" className="w-4 h-4" />
                </>
              )
              return (
                <div
                  key={c.title}
                  className={`${CARD} p-gutter-lg flex items-start gap-gutter-md`}
                >
                  <span className="w-11 h-11 rounded-full bg-primary-subtle text-primary inline-flex items-center justify-center shrink-0">
                    <Icon name={c.icon} className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <p className="text-title-sm text-on-surface">{c.title}</p>
                    <p className="text-body-md text-on-surface tabular-nums">
                      {c.text}
                    </p>
                    <p className="text-body-sm text-on-surface-variant">{c.meta}</p>
                    {c.external ? (
                      <a href={c.href} className={`${BTN.link} mt-gutter-xs`}>
                        {action}
                      </a>
                    ) : (
                      <LocalizedClientLink
                        href={c.href}
                        className={`${BTN.link} mt-gutter-xs`}
                      >
                        {action}
                      </LocalizedClientLink>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <ContactForm />
        </div>
      </section>
    </HelpBrowser>
  )
}
