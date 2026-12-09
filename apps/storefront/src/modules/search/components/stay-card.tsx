import type { Stay } from "@lib/data/stays"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BADGE, CARD, ROUTES } from "@modules/layout/site-map"

import { money, TYPE_LABELS } from "../params"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

// "4 guests · 2 bedrooms · Hot tub, Fireplace"
const facts = (stay: Stay) =>
  [
    plural(stay.guests, "guest"),
    plural(stay.bedrooms, "bedroom"),
    stay.amenities.slice(0, 2).join(", "),
  ]
    .filter(Boolean)
    .join(" · ")

// Stay card (+stayCard in design/pug/components/stay-card.pug); the whole card
// links to the stay through the title link's ::after
export default function StayCard({ stay }: { stay: Stay }) {
  const location = [stay.city, stay.province].filter(Boolean).join(", ")
  const instant = stay.booking_mode === "instant"

  return (
    <article
      className={`group relative flex flex-col h-full ${CARD} overflow-hidden hover:shadow-md transition-shadow duration-card-hover data-[selected=true]:border-primary data-[selected=true]:ring-2 data-[selected=true]:ring-primary data-[selected=true]:shadow-md scroll-mt-28`}
      data-testid="stay-card"
      data-stay-id={stay.id}
    >
      <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
        {stay.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={stay.thumbnail}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-card-hover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-on-surface-variant">
            <Icon name="camera" className="w-8 h-8" strokeWidth={1.5} />
          </span>
        )}
        {TYPE_LABELS[stay.property_type] && (
          <span
            className={`${BADGE.base} ${BADGE.neutral} absolute top-gutter-md left-gutter-md shadow-sm`}
          >
            {TYPE_LABELS[stay.property_type]}
          </span>
        )}
      </div>
      <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1">
        <div className="min-w-0">
          <h3 className="text-title-md text-on-surface">
            <LocalizedClientLink
              href={`${ROUTES.stays}/${stay.handle}`}
              className="after:absolute after:inset-0 focus:outline-none"
            >
              {stay.title}
            </LocalizedClientLink>
          </h3>
          {location && (
            <p className="text-body-sm text-on-surface-variant">{location}</p>
          )}
        </div>
        <p className="text-body-sm text-on-surface-variant">{facts(stay)}</p>
        <div className="mt-auto pt-gutter-sm border-t border-outline-variant flex items-baseline justify-between gap-gutter-sm">
          <span>
            <span className="text-title-md text-on-surface tabular-nums">
              {money(stay.price)}
            </span>
            <span className="text-body-sm text-on-surface-variant"> / night</span>
          </span>
          <span
            className={`text-label-md ${instant ? "text-primary" : "text-on-surface-variant"}`}
          >
            {instant ? "Instant book" : "Request to book"}
          </span>
        </div>
      </div>
    </article>
  )
}
