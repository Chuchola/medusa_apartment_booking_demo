import type { StayDetail } from "@lib/data/stays"
import type { IconName } from "@modules/layout/components/icon"
import { CANCEL_POLICIES, LISTING_AMENITIES } from "@modules/listings/data"

// Stay page helpers, ported from design/pug/components/stay/sections.pug.
// Dates are calendar days ("YYYY-MM-DD"), as the backend sends them.

// bookiland service fee the guest pays on top of the nights and cleaning
// (design: $640 -> $48). An estimate until checkout for stays exists.
export const GUEST_SERVICE_RATE = 0.075

// Check-in dates offered in the reserve card, and the longest stay
export const MAX_CHECK_IN_OPTIONS = 90
export const MAX_NIGHTS = 30

export const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`

// "4 guests · 2 bedrooms · 2 beds · 1 bath"
export const stayFacts = (stay: StayDetail) =>
  [
    plural(stay.guests, "guest"),
    plural(stay.bedrooms, "bedroom"),
    plural(stay.beds, "bed"),
    plural(stay.baths, "bath"),
  ].join(" · ")

const AMENITY_ICONS = new Map<string, IconName>(
  LISTING_AMENITIES.map(([icon, label]) => [label, icon])
)
export const amenityIcon = (label: string): IconName =>
  AMENITY_ICONS.get(label) ?? "check"

export const cancelPolicy = (value: StayDetail["cancellation_policy"]) =>
  CANCEL_POLICIES.find((p) => p.value === value) ?? CANCEL_POLICIES[0]

const toDate = (day: string) => new Date(`${day}T00:00:00Z`)

export const addDays = (day: string, days: number) => {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

// "Dec 14, 2026", or "Dec 14" with year: false
export const formatDay = (day: string, { year = true } = {}) =>
  toDate(day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(year ? { year: "numeric" } : {}),
    timeZone: "UTC",
  })

// Nights bookable in a row from `day` (the check-in night included)
export const nightsInARow = (nights: Set<string>, day: string) => {
  let count = 0
  while (count < MAX_NIGHTS && nights.has(addDays(day, count))) {
    count++
  }
  return count
}

// Check-in days that start at least the minimum stay of bookable nights
export const checkInDays = (stay: StayDetail) => {
  const nights = new Set(stay.available_nights)
  const min = Math.max(1, stay.min_nights)
  const days: string[] = []
  for (const day of stay.available_nights) {
    if (nightsInARow(nights, day) >= min) {
      days.push(day)
      if (days.length >= MAX_CHECK_IN_OPTIONS) break
    }
  }
  return days
}

// Days before check-in up to which the policy refunds (CANCEL_POLICIES)
const REFUND_DAYS = { flexible: 1, moderate: 5, strict: 14 } as const

// "Free cancellation until Dec 9", or null once that day has passed
export const cancellationNote = (
  policy: StayDetail["cancellation_policy"],
  checkIn: string,
  today: string
) => {
  const until = addDays(checkIn, -REFUND_DAYS[policy])
  if (until < today) {
    return null
  }
  const refund = policy === "strict" ? "50% refund" : "Free cancellation"
  return `${refund} until ${formatDay(until, { year: false })}`
}

export const priceLines = (stay: StayDetail, nights: number) => {
  const subtotal = stay.price * nights
  const service = Math.round(subtotal * GUEST_SERVICE_RATE)
  return {
    subtotal,
    cleaning: stay.cleaning_fee,
    service,
    total: subtotal + stay.cleaning_fee + service,
  }
}
