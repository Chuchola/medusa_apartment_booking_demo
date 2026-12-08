import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import EarningsEstimator from "@modules/hosting/components/earnings-estimator"
import {
  HOSTING_BENEFITS,
  HOSTING_FAQ,
  HOSTING_RESOURCES,
  HOSTING_STEPS,
  HOST_STORY,
} from "@modules/hosting/data"
import Icon from "@modules/layout/components/icon"
import { BTN, CARD, CONTAINER, EYEBROW, ROUTES } from "@modules/layout/site-map"
import { POLICY_DOCS } from "@modules/policies/docs"

// "List your cabin" landing for future hosts, ported from design/pug/pages/19_list_your_cabin_page.pug.
// The call to action follows the visitor: guests sign up, signed-in members go to Post a new listing.

const LIGHT_BTN =
  "inline-flex items-center justify-center gap-gutter-sm min-h-11 px-gutter-xl py-gutter-sm rounded-full bg-surface-lowest text-primary hover:bg-primary-subtle text-label-lg transition-colors duration-state-change"

function CtaButton({ signedIn, light }: { signedIn: boolean; light?: boolean }) {
  const className = light ? LIGHT_BTN : BTN.primary

  return signedIn ? (
    <LocalizedClientLink href={ROUTES.newListing} className={className}>
      <Icon name="plus" className="w-4 h-4" />
      <span>Post a new listing</span>
    </LocalizedClientLink>
  ) : (
    <LocalizedClientLink href={ROUTES.signUp} className={className}>
      <span>Start hosting</span>
      <Icon name="arrowRight" className="w-4 h-4" />
    </LocalizedClientLink>
  )
}

function SectionTitle({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-gutter-xs max-w-2xl">
      <span className={EYEBROW}>{eyebrow}</span>
      <h2
        id={id}
        className="text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
      >
        {title}
      </h2>
    </div>
  )
}

export default function HostingTemplate({ signedIn }: { signedIn: boolean }) {
  return (
    <>
      <section className="bg-surface-low border-b border-outline-variant">
        <div
          className={`${CONTAINER} py-section md:py-section-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl lg:gap-section items-center`}
        >
          <div className="flex flex-col gap-gutter-lg">
            <span className={EYEBROW}>Host on bookiland</span>
            <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Share your cabin with travelers who look after it
            </h1>
            <p className="text-body-lg text-on-surface-variant text-pretty max-w-xl">
              bookiland lists hand-picked cabins, A-frames and glampings across
              the US. You keep your calendar, your rules and 97% of what guests
              pay for the nights.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <CtaButton signedIn={signedIn} />
            </div>
          </div>
          <EarningsEstimator />
        </div>
      </section>

      <div className={`${CONTAINER} py-section flex flex-col gap-section-lg`}>
        <section aria-labelledby="steps-title" className="flex flex-col gap-gutter-lg">
          <SectionTitle
            id="steps-title"
            eyebrow="How it works"
            title="Three steps to your first guest"
          />
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {HOSTING_STEPS.map((s, i) => (
              <li key={s.title} className={`${CARD} p-gutter-lg flex flex-col gap-gutter-md`}>
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
                    <Icon name={s.icon} className="w-6 h-6" strokeWidth={1.75} />
                  </span>
                  <span className="text-label-md text-on-surface-variant tabular-nums">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="text-title-md text-on-surface">{s.title}</h3>
                <p className="text-body-sm text-on-surface-variant text-pretty">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="benefits-title"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-gutter-xl items-center"
        >
          <div className="relative aspect-[4/3] lg:aspect-[4/5] rounded-md overflow-hidden bg-surface-container">
            <Image
              src="/images/cedar-ridge-hot-tub.png"
              alt="Hot tub on the deck of Cedar Ridge Cabin at dusk"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-gutter-lg">
            <SectionTitle id="benefits-title" eyebrow="Why bookiland" title="Hosting that stays simple" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {HOSTING_BENEFITS.map((b) => (
                <div key={b.title} className="flex flex-col gap-gutter-sm">
                  <span className="w-10 h-10 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
                    <Icon name={b.icon} className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="text-title-md text-on-surface">{b.title}</h3>
                  <p className="text-body-sm text-on-surface-variant text-pretty">{b.text}</p>
                  {b.href && (
                    <LocalizedClientLink href={b.href} className={BTN.link}>
                      <span>Learn more</span>
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </LocalizedClientLink>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="A host's story"
          className={`${CARD} p-gutter-lg md:p-section flex flex-col md:flex-row gap-gutter-xl md:items-center`}
        >
          <Image
            src={HOST_STORY.avatar}
            alt=""
            width={112}
            height={112}
            className="w-20 h-20 md:w-28 md:h-28 rounded-full object-cover shrink-0"
          />
          <figure className="flex flex-col gap-gutter-md">
            <blockquote className="text-title-lg md:text-headline-md text-on-surface text-pretty">
              <p>“{HOST_STORY.quote}”</p>
            </blockquote>
            <figcaption className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs text-body-sm text-on-surface-variant">
              <span className="text-title-sm text-on-surface">{HOST_STORY.name}</span>
              <span>
                Host since {HOST_STORY.memberSince} · {HOST_STORY.city}
              </span>
              <span className="inline-flex items-center gap-gutter-xs shrink-0">
                <Icon name="star" solid className="w-4 h-4 text-accent" />
                <span className="text-label-lg tabular-nums text-on-surface">
                  {HOST_STORY.rating}
                </span>
                <span className="text-body-sm text-on-surface-variant tabular-nums">
                  ({HOST_STORY.reviews} reviews)
                </span>
              </span>
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="resources-title" className="flex flex-col gap-gutter-lg">
          <SectionTitle id="resources-title" eyebrow="Before you start" title="Read up on hosting" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {HOSTING_RESOURCES.map((k) => {
              const d = POLICY_DOCS[k]
              return (
                <LocalizedClientLink
                  key={k}
                  href={d.href}
                  className={`${CARD} p-gutter-lg flex flex-col gap-gutter-sm hover:border-primary hover:shadow-sm transition-colors duration-state-change`}
                >
                  <span className="w-10 h-10 rounded-md bg-primary-subtle text-primary inline-flex items-center justify-center">
                    <Icon name={d.icon} className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-title-md text-on-surface">{d.title}</span>
                  <span className="text-body-sm text-on-surface-variant text-pretty">{d.intro}</span>
                  <span className="text-label-md text-primary mt-auto inline-flex items-center gap-gutter-xs">
                    Read
                    <Icon name="arrowRight" className="w-4 h-4" />
                  </span>
                </LocalizedClientLink>
              )
            })}
          </div>
        </section>

        <section
          aria-labelledby="hosting-faq-title"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-gutter-xl items-start"
        >
          <div className="flex flex-col gap-gutter-sm">
            <h2
              id="hosting-faq-title"
              className="text-headline-lg-mobile md:text-headline-lg text-on-surface"
            >
              Questions from new hosts
            </h2>
            <p className="text-body-md text-on-surface-variant">
              More answers in the{" "}
              <LocalizedClientLink
                href={`${ROUTES.support}#faq-listings`}
                className="text-primary hover:underline"
              >
                Help Center
              </LocalizedClientLink>
              .
            </p>
          </div>
          <div className={`${CARD} divide-y divide-outline-variant`}>
            {HOSTING_FAQ.map(([q, a]) => (
              <details key={q} className="group/faq">
                <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-title-sm text-on-surface hover:text-primary">
                  <span>{q}</span>
                  <Icon
                    name="chevronDown"
                    className="w-5 h-5 text-on-surface-variant shrink-0 group-open/faq:rotate-180 transition-transform"
                  />
                </summary>
                <p className="px-gutter-lg pb-gutter-lg -mt-gutter-xs text-body-md text-on-surface-variant text-pretty">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-md bg-primary text-on-primary p-gutter-xl md:p-section flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <h2 className="text-headline-lg-mobile md:text-headline-lg text-balance">
              Ready when your cabin is
            </h2>
            <p className="text-body-md opacity-90">
              Save a draft now and publish when the photos are ready. Listing is
              free.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <CtaButton signedIn={signedIn} light />
          </div>
        </section>
      </div>
    </>
  )
}
