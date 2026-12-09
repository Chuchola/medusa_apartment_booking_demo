"use client"

import { useEffect, useMemo, useState } from "react"

import { isOwnListing } from "@lib/data/listings"

import type { StayDetail } from "@lib/data/stays"
import { FormAlert } from "@modules/common/components/form"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import useSessionPerson from "@modules/layout/components/use-session-person"
import { BTN, CARD, CONTAINER, ROUTES } from "@modules/layout/site-map"
import { money } from "@modules/search/params"

import {
  addDays,
  cancellationNote,
  checkInDays,
  formatDay,
  nightsInARow,
  plural,
  priceLines,
} from "../data"

const SELECT =
  "appearance-none bg-transparent text-label-lg text-on-surface focus:outline-none pr-6 cursor-pointer disabled:cursor-default"

// Reserve card (+reserveCard) and, below lg, the bar pinned to the bottom
// (+reserveBar). Dates come from the host's calendar; booking itself is not
// built yet, so Reserve says so and nothing is held or charged.
export default function ReserveCard({ stay }: { stay: StayDetail }) {
  const person = useSessionPerson()
  const days = useMemo(() => checkInDays(stay), [stay])
  const nightSet = useMemo(() => new Set(stay.available_nights), [stay])
  const minNights = Math.max(1, stay.min_nights)

  const [checkIn, setCheckIn] = useState(days[0] ?? "")
  const maxNights = checkIn ? nightsInARow(nightSet, checkIn) : 0
  const [nights, setNights] = useState(minNights)
  const length = Math.min(Math.max(nights, minNights), Math.max(maxNights, minNights))
  const [guests, setGuests] = useState(Math.min(2, stay.guests))
  const [requested, setRequested] = useState(false)
  // The host looking at their own stay can't book it. Checked for whoever is
  // signed in (key); undefined while the answer for them is on its way.
  const ownerKey = person?.isHost ? `${person.email}:${stay.id}` : null
  const [ownCheck, setOwnCheck] = useState<{ key: string; mine: boolean } | null>(null)
  const own = ownerKey
    ? ownCheck?.key === ownerKey
      ? ownCheck.mine
      : undefined
    : false

  useEffect(() => {
    if (!ownerKey) return
    let live = true
    isOwnListing(stay.id)
      .catch(() => false)
      .then((mine) => live && setOwnCheck({ key: ownerKey, mine }))
    return () => {
      live = false
    }
  }, [ownerKey, stay.id])

  const lines = priceLines(stay, length)
  const today = new Date().toISOString().slice(0, 10)
  const note = checkIn
    ? cancellationNote(stay.cancellation_policy, checkIn, today)
    : null
  const instant = stay.booking_mode === "instant"
  const open = days.length > 0
  const nightOptions = Array.from(
    { length: Math.max(0, maxNights - minNights + 1) },
    (_, i) => minNights + i
  )

  return (
    <>
      <aside
        id="reserve"
        aria-label="Reserve this stay"
        className={`${CARD} p-gutter-xl flex flex-col gap-gutter-lg shadow-sm lg:sticky lg:top-28 scroll-mt-24`}
        data-testid="reserve-card"
      >
        <div className="flex items-baseline justify-between gap-gutter-md">
          <span>
            <span className="text-headline-md text-on-surface tabular-nums">
              {money(stay.price)}
            </span>
            <span className="text-body-sm text-on-surface-variant"> / night</span>
          </span>
          <span
            className={`inline-flex items-center gap-gutter-xs text-label-md ${instant ? "text-primary" : "text-on-surface-variant"}`}
          >
            <Icon name={instant ? "bolt" : "chat"} className="w-4 h-4" strokeWidth={1.75} />
            {instant ? "Instant book" : "Request to book"}
          </span>
        </div>

        {open ? (
          <div className="rounded border border-outline-variant divide-y divide-outline-variant">
            <div className="grid grid-cols-2 divide-x divide-outline-variant">
              <div className="relative flex flex-col px-gutter-lg py-gutter-sm">
                <label htmlFor="checkin-select" className="text-label-md text-on-surface-variant">
                  Check-in
                </label>
                <select
                  id="checkin-select"
                  value={checkIn}
                  onChange={(e) => {
                    setCheckIn(e.target.value)
                    setRequested(false)
                  }}
                  className={SELECT}
                  data-testid="checkin-select"
                >
                  {days.map((day) => (
                    <option key={day} value={day}>
                      {formatDay(day)}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevronDown"
                  className="w-4 h-4 text-on-surface-variant absolute right-gutter-md bottom-3 pointer-events-none"
                />
              </div>
              <div className="relative flex flex-col px-gutter-lg py-gutter-sm">
                <label htmlFor="nights-select" className="text-label-md text-on-surface-variant">
                  Stay length
                </label>
                <select
                  id="nights-select"
                  value={length}
                  onChange={(e) => {
                    setNights(Number(e.target.value))
                    setRequested(false)
                  }}
                  className={SELECT}
                  data-testid="nights-select"
                >
                  {nightOptions.map((n) => (
                    <option key={n} value={n}>
                      {plural(n, "night")}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevronDown"
                  className="w-4 h-4 text-on-surface-variant absolute right-gutter-md bottom-3 pointer-events-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm">
              <div>
                <span id="guests-title" className="block text-label-md text-on-surface-variant">
                  Guests
                </span>
                <output
                  htmlFor="guests-dec guests-inc"
                  className="text-label-lg text-on-surface tabular-nums"
                  data-testid="guests-count"
                >
                  {plural(guests, "guest")}
                </output>
              </div>
              <div className="flex items-center gap-gutter-sm" role="group" aria-labelledby="guests-title">
                <button
                  id="guests-dec"
                  type="button"
                  aria-label="Decrease guests"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className={`${BTN.icon} disabled:opacity-40`}
                >
                  <Icon name="minus" className="w-4 h-4" />
                </button>
                <button
                  id="guests-inc"
                  type="button"
                  aria-label="Increase guests"
                  disabled={guests >= stay.guests}
                  onClick={() => setGuests((g) => Math.min(stay.guests, g + 1))}
                  className={`${BTN.icon} disabled:opacity-40`}
                >
                  <Icon name="plus" className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <FormAlert tone="info" title="No open dates right now">
            The host hasn&apos;t opened any nights for booking. Check back soon.
          </FormAlert>
        )}

        {person === null ? (
          <div className="flex flex-col gap-gutter-sm">
            <LocalizedClientLink
              href={ROUTES.signIn}
              className={`${BTN.primary} w-full min-h-12`}
              data-testid="login-to-reserve"
            >
              Log in to reserve
            </LocalizedClientLink>
            <p className="text-body-sm text-on-surface-variant text-center">
              New here?{" "}
              <LocalizedClientLink href={ROUTES.signUp} className="text-primary underline">
                Sign up
              </LocalizedClientLink>
            </p>
          </div>
        ) : own ? (
          <FormAlert tone="info" title="This is your listing" data-testid="reserve-own">
            Hosts can&apos;t book their own stays, so booking is turned off
            here. Guests see the dates and price above. To change them, open{" "}
            <LocalizedClientLink href={ROUTES.listings} className="text-primary underline">
              Your listings
            </LocalizedClientLink>
            .
          </FormAlert>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              disabled={!open || person === undefined || own === undefined || requested}
              onClick={() => setRequested(true)}
              className={`${BTN.primary} w-full min-h-12`}
              data-testid="reserve-button"
            >
              {instant ? "Reserve stay" : "Request to book"}
            </button>
            {/* Placeholder: bookings aren't built yet */}
            {requested && (
              <FormAlert tone="info" title="Booking opens soon" data-testid="reserve-soon">
                Online booking isn&apos;t live yet, so nothing was reserved or
                charged. {formatDay(checkIn)}, {plural(length, "night")},{" "}
                {plural(guests, "guest")}: {money(lines.total)} total.
              </FormAlert>
            )}
          </div>
        )}

        {open && !requested && !own && (
          <p className="text-body-sm text-on-surface-variant text-center">
            {[note, "You won't be charged yet"].filter(Boolean).join(" · ")}
          </p>
        )}

        {open && (
          <dl className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant text-body-md">
            <div className="flex justify-between gap-gutter-md">
              <dt className="text-on-surface-variant">
                {money(stay.price)} × {plural(length, "night")}
              </dt>
              <dd className="tabular-nums">{money(lines.subtotal)}</dd>
            </div>
            {lines.cleaning > 0 && (
              <div className="flex justify-between gap-gutter-md">
                <dt className="text-on-surface-variant">Cleaning fee</dt>
                <dd className="tabular-nums">{money(lines.cleaning)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-gutter-md">
              <dt className="text-on-surface-variant">bookiland service fee</dt>
              <dd className="tabular-nums">{money(lines.service)}</dd>
            </div>
            <div className="flex justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant text-title-md">
              <dt>Total (USD)</dt>
              <dd className="tabular-nums" data-testid="reserve-total">
                {money(lines.total)}
              </dd>
            </div>
          </dl>
        )}
      </aside>

      {/* Phones and tablets: price and a jump to the reserve card */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-lowest/95 backdrop-blur border-t border-outline-variant">
        <div className={`${CONTAINER} py-gutter-md flex items-center justify-between gap-gutter-md`}>
          <div className="flex flex-col">
            <span>
              <span className="text-title-md text-on-surface tabular-nums">{money(stay.price)}</span>
              <span className="text-body-sm text-on-surface-variant"> / night</span>
            </span>
            {open && (
              <span className="text-body-sm text-on-surface-variant">
                {formatDay(checkIn, { year: false })}–
                {formatDay(addDays(checkIn, length), { year: false })} · total{" "}
                {money(lines.total)}
              </span>
            )}
          </div>
          <a href="#reserve" className={own ? BTN.secondary : BTN.primary}>
            {own ? "Your listing" : "Reserve"}
          </a>
        </div>
      </div>
    </>
  )
}
