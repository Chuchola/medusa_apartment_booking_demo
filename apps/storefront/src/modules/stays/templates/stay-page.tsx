import type { StayDetail } from "@lib/data/stays"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Avatar from "@modules/layout/components/avatar"
import Icon, { type IconName } from "@modules/layout/components/icon"
import { BADGE, BTN, CONTAINER, ROUTES, TILE } from "@modules/layout/site-map"
import { TYPE_LABELS } from "@modules/search/params"

import ComingSoonButton from "../components/coming-soon-button"
import ReserveCard from "../components/reserve-card"
import StayActions from "../components/stay-actions"
import StayGallery from "../components/stay-gallery"
import { amenityIcon, cancelPolicy, plural, stayFacts } from "../data"

// Amenities shown before "Show all"
const AMENITY_PREVIEW = 6

const SECTION = "flex flex-col gap-gutter-lg py-section border-b border-outline-variant"

// "36.2704° N, 121.8081° W"
const coordinates = (lat: number, lng: number) =>
  `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? "E" : "W"}`

const hostPerson = (host: NonNullable<StayDetail["host"]>) => ({
  name: host.name,
  initials: host.initials,
  avatarUrl: host.avatar_url,
})

// Stay page (design/05_stay_detail_page). Reviews, saving and messaging the
// host aren't built yet: their spots hold placeholders.
export default function StayPage({ stay }: { stay: StayDetail }) {
  const location = [stay.city, stay.province].filter(Boolean).join(", ")
  const typeLabel = TYPE_LABELS[stay.property_type] ?? "Stay"
  const policy = cancelPolicy(stay.cancellation_policy)
  const paragraphs = stay.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)

  const highlights: { icon: IconName; title: string; text: string }[] = [
    stay.booking_mode === "instant"
      ? { icon: "bolt", title: "Instant book", text: "Book open dates right away, no waiting for the host." }
      : { icon: "chat", title: "Request to book", text: `${stay.host?.first_name ?? "The host"} accepts or declines each request within 24 hours.` },
    { icon: "key", title: `Check in after ${stay.check_in_time}`, text: `Check out by ${stay.check_out_time}. Minimum stay ${plural(stay.min_nights, "night")}.` },
    { icon: "calendar", title: `${policy.label} cancellation`, text: policy.text },
  ]

  return (
    <div className={`${CONTAINER} pt-gutter-xl pb-24 lg:pb-section flex flex-col gap-gutter-xl`} data-testid="stay-page">
      {/* Header */}
      <div className="flex flex-col gap-gutter-md">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-gutter-xs text-body-sm text-on-surface-variant">
            <li>
              <LocalizedClientLink href={ROUTES.home} className="hover:text-primary">Home</LocalizedClientLink>
            </li>
            <li aria-hidden="true"><Icon name="chevronRight" className="w-3.5 h-3.5" /></li>
            <li>
              <LocalizedClientLink href={ROUTES.search} className="hover:text-primary">Explore stays</LocalizedClientLink>
            </li>
            {location && (
              <>
                <li aria-hidden="true"><Icon name="chevronRight" className="w-3.5 h-3.5" /></li>
                <li>
                  <LocalizedClientLink
                    href={`${ROUTES.search}?q=${encodeURIComponent(stay.city ?? location)}`}
                    className="hover:text-primary"
                  >
                    {location}
                  </LocalizedClientLink>
                </li>
              </>
            )}
            <li aria-hidden="true"><Icon name="chevronRight" className="w-3.5 h-3.5" /></li>
            <li aria-current="page" className="text-on-surface">{stay.title}</li>
          </ol>
        </nav>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className={`${BADGE.base} ${BADGE.info}`}>{typeLabel}</span>
              {stay.latitude !== null && stay.longitude !== null && (
                <span className="font-mono text-mono-sm text-on-surface-variant" title="Approximate area">
                  {coordinates(stay.latitude, stay.longitude)}
                </span>
              )}
            </div>
            <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">{stay.title}</h1>
            <div className="flex flex-wrap items-center gap-gutter-sm text-body-md text-on-surface-variant">
              {/* Placeholder until reviews exist */}
              <span className="inline-flex items-center gap-gutter-xs">
                <Icon name="star" solid className="w-4 h-4 text-accent" />
                <span className="text-on-surface">New</span>
              </span>
              {location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-gutter-xs">
                    <Icon name="pin" className="w-4 h-4" strokeWidth={1.75} />
                    {location}
                  </span>
                </>
              )}
            </div>
          </div>
          <StayActions title={stay.title} />
        </div>
      </div>

      <StayGallery photos={stay.photos} title={stay.title} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-section items-start pt-gutter-lg">
        <div className="lg:col-span-7 xl:col-span-8 min-w-0">
          {/* Highlights */}
          <div className="flex flex-col gap-gutter-lg pb-section border-b border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="text-headline-md text-on-surface">
                  {typeLabel}
                  {stay.host ? ` hosted by ${stay.host.first_name}` : ""}
                </h2>
                <p className="text-body-md text-on-surface-variant">{stayFacts(stay)}</p>
              </div>
              {stay.host && <Avatar person={hostPerson(stay.host)} className="w-14 h-14" />}
            </div>
            <ul className="flex flex-col gap-gutter-lg">
              {highlights.map((h) => (
                <li key={h.title} className="flex items-start gap-gutter-md">
                  <span className="w-10 h-10 rounded bg-primary-subtle text-primary flex items-center justify-center shrink-0">
                    <Icon name={h.icon} className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="text-title-md text-on-surface">{h.title}</h3>
                    <p className="text-body-md text-on-surface-variant">{h.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          {paragraphs.length > 0 && (
            <section aria-labelledby="about-title" className={`${SECTION} gap-gutter-md`}>
              <h2 id="about-title" className="text-headline-md text-on-surface">About this space</h2>
              {paragraphs.map((p, i) => (
                <p key={i} className="text-body-lg text-on-surface-variant text-pretty whitespace-pre-line">{p}</p>
              ))}
            </section>
          )}

          {/* Amenities */}
          {stay.amenities.length > 0 && (
            <section aria-labelledby="amenities-title" className={SECTION}>
              <h2 id="amenities-title" className="text-headline-md text-on-surface">What this place offers</h2>
              <AmenityList amenities={stay.amenities.slice(0, AMENITY_PREVIEW)} />
              {stay.amenities.length > AMENITY_PREVIEW && (
                <details className="group flex flex-col gap-gutter-lg">
                  <summary className={`${BTN.secondary} self-start list-none [&::-webkit-details-marker]:hidden`}>
                    <span className="group-open:hidden">Show all {stay.amenities.length} amenities</span>
                    <span className="hidden group-open:inline">Show fewer</span>
                  </summary>
                  <div className="pt-gutter-lg">
                    <AmenityList amenities={stay.amenities.slice(AMENITY_PREVIEW)} />
                  </div>
                </details>
              )}
            </section>
          )}

          {/* Things to know */}
          <section aria-labelledby="rules-title" className={SECTION}>
            <h2 id="rules-title" className="text-headline-md text-on-surface">Things to know</h2>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
              {[
                ["Check-in", `After ${stay.check_in_time}`],
                ["Checkout", `By ${stay.check_out_time}`],
                ["Minimum stay", plural(stay.min_nights, "night")],
                ["Cancellation", policy.label],
              ].map(([label, value]) => (
                <div key={label} className={`${TILE} p-gutter-md flex flex-col gap-gutter-xs`}>
                  <dt className="text-label-md text-on-surface-variant">{label}</dt>
                  <dd className="text-title-md text-on-surface">{value}</dd>
                </div>
              ))}
            </dl>
            {stay.house_rules && (
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="text-title-md text-on-surface">House rules</h3>
                <p className="text-body-md text-on-surface-variant whitespace-pre-line text-pretty">{stay.house_rules}</p>
              </div>
            )}
            <LocalizedClientLink href={ROUTES.cancellation} className={`${BTN.link} self-start`}>
              Read the cancellation policy
            </LocalizedClientLink>
          </section>

          {/* Reviews: placeholder until reviews are built */}
          <section aria-labelledby="reviews-title" className={SECTION} data-testid="stay-reviews">
            <h2 id="reviews-title" className="text-headline-md text-on-surface inline-flex items-center gap-gutter-sm">
              <Icon name="star" solid className="w-6 h-6 text-accent" />
              No reviews yet
            </h2>
            <div className={`${TILE} p-gutter-lg flex items-start gap-gutter-md`}>
              <Icon name="chat" className="w-6 h-6 text-on-surface-variant shrink-0" strokeWidth={1.5} />
              <p className="text-body-md text-on-surface-variant text-pretty">
                Guests can review a stay after checkout. Reviews and ratings for
                cleanliness, accuracy, check-in and location will appear here.
              </p>
            </div>
          </section>

          {/* Host */}
          {stay.host && (
            <section
              aria-labelledby="host-title"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg py-section"
            >
              <div className="flex items-center gap-gutter-lg">
                <Avatar person={hostPerson(stay.host)} className="w-16 h-16" textClassName="text-title-md" />
                <div>
                  <p className="text-label-md text-on-surface-variant">Meet your host</p>
                  <h2 id="host-title" className="text-title-lg text-on-surface">{stay.host.name}</h2>
                  {stay.host.member_since && (
                    <p className="text-body-sm text-on-surface-variant">Hosting on bookiland since {stay.host.member_since}</p>
                  )}
                </div>
              </div>
              {/* Placeholder until the inbox is built */}
              <ComingSoonButton
                label="Message host"
                icon="chat"
                soon="Messaging opens soon"
                className={`${BTN.secondary} shrink-0`}
                data-testid="message-host"
              />
            </section>
          )}
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <ReserveCard stay={stay} />
        </div>
      </div>
    </div>
  )
}

function AmenityList({ amenities }: { amenities: string[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
      {amenities.map((label) => (
        <li key={label} className="flex items-center gap-gutter-md min-h-11">
          <Icon name={amenityIcon(label)} className="w-6 h-6 text-on-surface-variant shrink-0" strokeWidth={1.5} />
          <span className="text-body-lg text-on-surface">{label}</span>
        </li>
      ))}
    </ul>
  )
}
