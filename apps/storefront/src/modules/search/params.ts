import type { StaySearchParams } from "@lib/data/stays"
import { LISTING_AMENITIES } from "@modules/listings/data"

// The /search page keeps its whole state in the URL, so results are shareable,
// work without JavaScript and survive a reload. Ported from
// design/pug/components/search/sections.pug and search-bar.pug.

export const PAGE_SIZE = 12

export const STAY_TYPES: [value: string, label: string][] = [
  ["", "All types"],
  ["cottage", "Countryside cottage"],
  ["glamping", "Glamping / Geodome"],
  ["aframe", "A-frame cabin"],
  ["barnhouse", "Barnhouse"],
]

export const TYPE_LABELS: Record<string, string> = Object.fromEntries(
  STAY_TYPES.filter(([value]) => value)
)

// Every amenity a host can pick (the wizard's list, with its icons), for the
// Amenities dropdown; values are the listing's amenity labels
export const AMENITY_FILTERS = LISTING_AMENITIES.map(([icon, label]) => ({ icon, label }))

export const SORTS: [value: string, label: string][] = [
  ["recommended", "Recommended"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["newest", "Newest"],
]

const ALL_AMENITIES = AMENITY_FILTERS.map((a) => a.label)

// Max price slider: the top stop means any price
export const PRICE = { min: 50, max: 1000, step: 25 }

export const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10]

export type SearchState = {
  q: string
  checkIn: string
  checkOut: string
  guests: number | null
  type: string
  maxPrice: number | null
  amenities: string[]
  instant: boolean
  sort: string
  page: number
}

type RawParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? ""

const all = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean)

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const positiveInt = (value: string) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

export const parseSearch = (raw: RawParams): SearchState => {
  const checkIn = ISO_DATE.test(first(raw.check_in)) ? first(raw.check_in) : ""
  const checkOut = ISO_DATE.test(first(raw.check_out)) ? first(raw.check_out) : ""
  const type = first(raw.type)
  const sort = first(raw.sort)
  const maxPrice = positiveInt(first(raw.max_price))

  return {
    q: first(raw.q).slice(0, 200),
    // Dates count only as a pair in order
    checkIn: checkIn && checkOut > checkIn ? checkIn : "",
    checkOut: checkIn && checkOut > checkIn ? checkOut : "",
    guests: positiveInt(first(raw.guests)),
    type: TYPE_LABELS[type] ? type : "",
    maxPrice: maxPrice && maxPrice < PRICE.max ? maxPrice : null,
    amenities: [...new Set(all(raw.amenities))].filter((a) => ALL_AMENITIES.includes(a)),
    instant: first(raw.instant) === "true",
    sort: SORTS.some(([value]) => value === sort) ? sort : "recommended",
    page: positiveInt(first(raw.page)) ?? 1,
  }
}

// The URL query of a state; defaults are left out
export const toQueryString = (state: SearchState) => {
  const params = new URLSearchParams()
  if (state.q) params.set("q", state.q)
  if (state.checkIn && state.checkOut) {
    params.set("check_in", state.checkIn)
    params.set("check_out", state.checkOut)
  }
  if (state.guests) params.set("guests", String(state.guests))
  if (state.type) params.set("type", state.type)
  if (state.maxPrice) params.set("max_price", String(state.maxPrice))
  state.amenities.forEach((a) => params.append("amenities", a))
  if (state.instant) params.set("instant", "true")
  if (state.sort !== "recommended") params.set("sort", state.sort)
  if (state.page > 1) params.set("page", String(state.page))
  const query = params.toString()
  return query ? `?${query}` : ""
}

// What the backend gets
export const toApiParams = (state: SearchState): StaySearchParams => ({
  q: state.q || undefined,
  type: state.type || undefined,
  amenities: state.amenities.length ? state.amenities : undefined,
  instant: state.instant || undefined,
  max_price: state.maxPrice ?? undefined,
  guests: state.guests ?? undefined,
  check_in: state.checkIn || undefined,
  check_out: state.checkOut || undefined,
  sort: state.sort,
  limit: PAGE_SIZE,
  offset: (state.page - 1) * PAGE_SIZE,
})

// Filters set, categories included (the badge on the Filters button)
export const activeFilterCount = (state: SearchState) =>
  (state.type ? 1 : 0) +
  (state.maxPrice ? 1 : 0) +
  state.amenities.length +
  (state.instant ? 1 : 0)

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

// "Nov 14–16" or "Nov 30 – Dec 2"
export const formatDates = (checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return ""
  const [from, to] = [shortDate(checkIn), shortDate(checkOut)]
  return from.split(" ")[0] === to.split(" ")[0]
    ? `${from}–${to.split(" ")[1]}`
    : `${from} – ${to}`
}

export const money = (amount: number) =>
  "$" + amount.toLocaleString("en-US", { maximumFractionDigits: 0 })
