import type { InboxConversation } from "@lib/data/inbox"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BTN, ROUTES, TILE } from "@modules/layout/site-map"
import { plural } from "@modules/stays/data"

import { bookingDates, nights, stateNote } from "../data"

// The stay, the dates once there is a booking, where things stand and the
// actions (+inboxDetailsBody in the design). Prices and booking actions come
// with requests and bookings.
export default function StayDetails({
  conversation: c,
}: {
  conversation: InboxConversation
}) {
  const note = stateNote(c)
  const stayHref = c.stay.handle ? `${ROUTES.stays}/${c.stay.handle}` : null

  const summary = (
    <>
      {c.stay.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={c.stay.thumbnail}
          alt=""
          className="w-20 h-16 rounded object-cover bg-surface-container shrink-0"
        />
      ) : (
        <span className="w-20 h-16 rounded bg-surface-container shrink-0" />
      )}
      <span className="min-w-0 flex flex-col">
        <span className="text-title-sm text-on-surface group-hover/stay:text-primary truncate">
          {c.stay.title}
        </span>
        {c.stay.location && (
          <span className="text-body-sm text-on-surface-variant">{c.stay.location}</span>
        )}
      </span>
    </>
  )

  return (
    <div className="flex flex-col gap-gutter-lg">
      {stayHref ? (
        <LocalizedClientLink href={stayHref} className="flex items-center gap-gutter-md group/stay">
          {summary}
        </LocalizedClientLink>
      ) : (
        <div className="flex items-center gap-gutter-md">{summary}</div>
      )}

      {c.booking && (
        <dl className="grid grid-cols-2 gap-gutter-sm">
          <div className={`${TILE} p-gutter-sm`}>
            <dt className="text-label-sm text-on-surface-variant">Dates</dt>
            <dd className="text-label-lg text-on-surface">{bookingDates(c.booking)}</dd>
          </div>
          <div className={`${TILE} p-gutter-sm`}>
            <dt className="text-label-sm text-on-surface-variant">Guests</dt>
            <dd className="text-label-lg text-on-surface">
              {plural(c.booking.guests, "guest")} · {plural(nights(c.booking), "night")}
            </dd>
          </div>
        </dl>
      )}

      {note && (
        <p className="flex items-start gap-gutter-sm text-body-sm text-on-surface-variant">
          <Icon name={note.icon} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
          <span>{note.text}</span>
        </p>
      )}

      {stayHref && (
        <div className="flex flex-wrap gap-gutter-sm">
          <LocalizedClientLink href={stayHref} className={BTN.secondary}>
            {c.role === "customer" ? "View stay" : "View listing"}
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}
