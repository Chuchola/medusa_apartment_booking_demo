import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

import {
  addDays,
  addMonths,
  isBookable,
  nightState,
  todayIso,
  type AvailabilityRules,
} from "../../modules/listing/availability"
import type { ExceptionType, ListingPhoto } from "../../modules/listing/constants"
import { nightlyPrice, type ListingRecord } from "../../workflows/listings/utils"
import type { StoreGetStaysParamsType } from "../store/stays/validators"

// Public stay search over published listings. Only what a guest may see
// before booking: city and state, never the street address or the host.

const STAY_FIELDS = [
  "id",
  "property_type",
  "guests",
  "bedrooms",
  "beds",
  "baths",
  "city",
  "province",
  "latitude",
  "longitude",
  "amenities",
  "booking_mode",
  "min_nights",
  "photos",
  "hosted_weekdays",
  "booking_window_months",
  "advance_notice_days",
  "availability_exceptions.start_date",
  "availability_exceptions.end_date",
  "availability_exceptions.type",
  "product.id",
  "product.title",
  "product.description",
  "product.handle",
  "product.status",
  "product.created_at",
  "product.variants.prices.amount",
  "product.variants.prices.currency_code",
]

type StayRecord = ListingRecord & {
  property_type: string
  guests: number
  bedrooms: number
  beds: number
  baths: number
  city: string | null
  province: string | null
  latitude: number | null
  longitude: number | null
  booking_mode: "request" | "instant"
  min_nights: number
  booking_window_months: number
  advance_notice_days: number
  availability_exceptions?: ({
    start_date: string
    end_date: string
    type: ExceptionType
  } | null)[]
  product?: ListingRecord["product"] & { created_at?: string | Date }
}

export type Stay = {
  id: string
  handle: string
  title: string
  property_type: string
  city: string | null
  province: string | null
  // Approximate map pin (the area, never the address); null if not located
  latitude: number | null
  longitude: number | null
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: string[]
  price: number
  currency_code: string
  booking_mode: "request" | "instant"
  min_nights: number
  thumbnail: string | null
  created_at: string
}

// Full state names, so "California" finds stays in CA
const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
  KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin",
  WY: "Wyoming",
}

const TYPE_WORDS: Record<string, string> = {
  cottage: "countryside cottage cabin",
  aframe: "a-frame cabin",
  glamping: "glamping geodome dome tent",
  barnhouse: "barnhouse barn farmhouse",
}

const words = (text: string) =>
  text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

// Every word of the query starts a word of the stay's text
const matchesQuery = (stay: Stay, description: string, q: string) => {
  const haystack = new Set(
    words(
      [
        stay.title,
        stay.city,
        stay.province,
        stay.province ? STATE_NAMES[stay.province] : "",
        TYPE_WORDS[stay.property_type],
        description,
      ]
        .filter(Boolean)
        .join(" ")
    )
  )
  return words(q).every((token) =>
    [...haystack].some((word) => word.startsWith(token))
  )
}

// Guests can book every night from check-in to the night before check-out,
// and the stay is at least the host's minimum
export const isAvailableFor = (
  rules: AvailabilityRules,
  minNights: number,
  checkIn: string,
  checkOut: string,
  today = todayIso()
) => {
  const nights: string[] = []
  for (let day = checkIn; day < checkOut; day = addDays(day, 1)) {
    nights.push(day)
  }
  return (
    nights.length >= minNights &&
    nights.every((day) => isBookable(nightState(day, rules, today)))
  )
}

const toStay = (listing: StayRecord): Stay | null => {
  const price = nightlyPrice(listing)
  const product = listing.product
  if (!product || price === null) {
    return null
  }
  const photos = (listing.photos ?? []) as ListingPhoto[]
  return {
    id: listing.id,
    handle: product.handle,
    title: product.title,
    property_type: listing.property_type,
    city: listing.city,
    province: listing.province,
    latitude: listing.latitude ?? null,
    longitude: listing.longitude ?? null,
    guests: listing.guests,
    bedrooms: listing.bedrooms,
    beds: listing.beds,
    baths: listing.baths,
    amenities: listing.amenities ?? [],
    price,
    currency_code: "usd",
    booking_mode: listing.booking_mode,
    min_nights: listing.min_nights,
    thumbnail: photos[0]?.url ?? null,
    created_at: new Date(product.created_at ?? 0).toISOString(),
  }
}

const rulesOf = (listing: StayRecord): AvailabilityRules => ({
  hosted_weekdays: listing.hosted_weekdays,
  booking_window_months: listing.booking_window_months,
  advance_notice_days: listing.advance_notice_days,
  exceptions: (listing.availability_exceptions ?? []).filter(
    (e): e is NonNullable<typeof e> => !!e
  ),
})

const SORTERS: Record<StoreGetStaysParamsType["sort"], (a: Stay, b: Stay) => number> = {
  // Instant book first, then the newest
  recommended: (a, b) =>
    Number(b.booking_mode === "instant") - Number(a.booking_mode === "instant") ||
    b.created_at.localeCompare(a.created_at),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
}

// Filters and sorts the listings. Exported for unit tests.
export const filterStays = (
  listings: StayRecord[],
  params: Omit<StoreGetStaysParamsType, "limit" | "offset">,
  today = todayIso()
): Stay[] => {
  const withDates =
    !!params.check_in && !!params.check_out && params.check_out > params.check_in

  return listings
    .filter((listing) => listing.product?.status === "published")
    .flatMap((listing) => {
      const stay = toStay(listing)
      if (!stay) return []
      const ok =
        (!params.type || stay.property_type === params.type) &&
        (!params.max_price || stay.price <= params.max_price) &&
        (!params.guests || stay.guests >= params.guests) &&
        (!params.instant || stay.booking_mode === "instant") &&
        (params.amenities ?? []).every((a) => stay.amenities.includes(a)) &&
        (!params.q ||
          matchesQuery(stay, listing.product?.description ?? "", params.q)) &&
        (!withDates ||
          isAvailableFor(
            rulesOf(listing),
            stay.min_nights,
            params.check_in!,
            params.check_out!,
            today
          ))
      return ok ? [stay] : []
    })
    .sort(SORTERS[params.sort])
}

// Published listings matching the params, one page of them. Few enough
// listings to filter in memory; move to the search index when that changes.
export const searchStays = async (
  scope: MedusaContainer,
  { limit, offset, ...params }: StoreGetStaysParamsType
) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)

  // The status lives on the product: published listings are found through it
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["listing.id"],
    filters: { status: "published" },
  })
  const ids = (products as { listing?: { id: string } | null }[])
    .map((p) => p.listing?.id)
    .filter((id): id is string => !!id)
  if (!ids.length) {
    return { stays: [], count: 0, limit, offset }
  }

  const { data } = await query.graph({
    entity: "listing",
    fields: STAY_FIELDS,
    filters: {
      id: ids,
      ...(params.type ? { property_type: params.type } : {}),
    },
  })
  const stays = filterStays(data as unknown as StayRecord[], params)

  return {
    stays: stays.slice(offset, offset + limit),
    count: stays.length,
    limit,
    offset,
  }
}

// One stay's page (the storefront's /stays/[handle]): the search fields plus
// the description, every photo, fees, rules, the host's public profile and
// the nights guests can book. Still no street address and no host email.

const STAY_DETAIL_FIELDS = [
  ...STAY_FIELDS,
  "cleaning_fee",
  "check_in_time",
  "check_out_time",
  "cancellation_policy",
  "house_rules",
  "customer.first_name",
  "customer.last_name",
  "customer.metadata",
  "customer.created_at",
]

type StayDetailRecord = StayRecord & {
  cleaning_fee: number | null
  check_in_time: string
  check_out_time: string
  cancellation_policy: "flexible" | "moderate" | "strict"
  house_rules: string | null
  customer?: {
    first_name: string | null
    last_name: string | null
    metadata: Record<string, unknown> | null
    created_at?: string | Date
  } | null
}

export type StayHost = {
  // "Elena V."
  name: string
  first_name: string
  initials: string
  avatar_url: string | null
  // Year the host joined
  member_since: number | null
}

export type StayDetail = Stay & {
  description: string
  photos: string[]
  cleaning_fee: number
  check_in_time: string
  check_out_time: string
  cancellation_policy: "flexible" | "moderate" | "strict"
  house_rules: string | null
  host: StayHost | null
  // Bookable nights from today to the end of the booking window, in order
  available_nights: string[]
}

// A customer as other people see them: first name, last initial, photo. The
// stay page shows its host this way, the inbox both sides.
export const publicHost = (
  customer: {
    first_name: string | null
    last_name: string | null
    metadata: Record<string, unknown> | null
    created_at?: string | Date
  } | null | undefined
): StayHost | null => {
  if (!customer) {
    return null
  }
  const first = customer.first_name?.trim() || "Host"
  const last = customer.last_name?.trim() ?? ""
  const avatar = customer.metadata?.avatar_url
  const joined = customer.created_at ? new Date(customer.created_at) : null
  return {
    name: last ? `${first} ${last[0]}.` : first,
    first_name: first,
    initials: `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase(),
    avatar_url: typeof avatar === "string" && avatar ? avatar : null,
    member_since:
      joined && !Number.isNaN(joined.getTime()) ? joined.getUTCFullYear() : null,
  }
}

// Every bookable night from today until the booking window closes
export const availableNights = (rules: AvailabilityRules, today = todayIso()) => {
  const nights: string[] = []
  const end = addMonths(today, rules.booking_window_months)
  for (let day = today; day < end; day = addDays(day, 1)) {
    if (isBookable(nightState(day, rules, today))) {
      nights.push(day)
    }
  }
  return nights
}

// The stay page's data, or null unless the listing is published. Exported
// for unit tests.
export const toStayDetail = (
  listing: StayDetailRecord,
  today = todayIso()
): StayDetail | null => {
  if (listing.product?.status !== "published") {
    return null
  }
  const stay = toStay(listing)
  if (!stay) {
    return null
  }
  return {
    ...stay,
    description: listing.product?.description ?? "",
    photos: ((listing.photos ?? []) as ListingPhoto[]).map((p) => p.url),
    cleaning_fee: Number(listing.cleaning_fee ?? 0),
    check_in_time: listing.check_in_time,
    check_out_time: listing.check_out_time,
    cancellation_policy: listing.cancellation_policy,
    house_rules: listing.house_rules,
    host: publicHost(listing.customer),
    available_nights: availableNights(rulesOf(listing), today),
  }
}

// A published stay by its product handle; 404 otherwise
export const getStay = async (scope: MedusaContainer, handle: string) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const notFound = () =>
    new MedusaError(MedusaError.Types.NOT_FOUND, `Stay "${handle}" was not found`)

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["listing.id"],
    filters: { handle, status: "published" },
  })
  const id = (products as { listing?: { id: string } | null }[])[0]?.listing?.id
  if (!id) {
    throw notFound()
  }

  const { data } = await query.graph({
    entity: "listing",
    fields: STAY_DETAIL_FIELDS,
    filters: { id },
  })
  const stay = data[0] ? toStayDetail(data[0] as unknown as StayDetailRecord) : null
  if (!stay) {
    throw notFound()
  }
  return stay
}
