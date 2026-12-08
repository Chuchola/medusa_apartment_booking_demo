// Values shared by the data model, the validators and the workflows. The
// storefront wizard (apps/storefront/src/modules/listings/data.ts) mirrors them.

export const LISTING_STATUSES = [
  "draft",
  "pending",
  "published",
  "rejected",
  // Hidden by the host: out of search and not bookable; reopening publishes it again
  "closed",
] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]

// The host may change these. A listing in review is locked until it is
// reviewed. Changes to a published or closed listing apply right away.
export const EDITABLE_STATUSES: ListingStatus[] = [
  "draft",
  "rejected",
  "published",
  "closed",
]

// Live listings (in search, or hidden by the host) must stay complete
export const LIVE_STATUSES: ListingStatus[] = ["published", "closed"]

// These can be sent to moderation
export const SUBMITTABLE_STATUSES: ListingStatus[] = ["draft", "rejected"]

// Product status for each listing status
export const PRODUCT_STATUS: Record<ListingStatus, string> = {
  draft: "draft",
  pending: "proposed",
  published: "published",
  rejected: "rejected",
  closed: "draft",
}

export const PROPERTY_TYPES = [
  "cottage",
  "aframe",
  "glamping",
  "barnhouse",
] as const

export const BOOKING_MODES = ["request", "instant"] as const

export const CANCELLATION_POLICIES = ["flexible", "moderate", "strict"] as const

export const AMENITIES = [
  "Hot tub",
  "Fireplace",
  "Wi-Fi",
  "EV charger",
  "Pet-friendly",
  "Lake or river access",
  "Full kitchen",
  "Firepit",
  "Washer & dryer",
  "Self check-in",
  "Hiking trail",
  "Workspace",
] as const

export const CHECK_IN_TIMES = ["2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"] as const
export const CHECK_OUT_TIMES = ["10:00 AM", "11:00 AM", "12:00 PM"] as const
export const MIN_NIGHTS = [1, 2, 3, 5, 7] as const

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL",
  "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT",
  "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
] as const

export const MIN_NIGHTLY_PRICE = 50
export const MAX_PRICE = 5000
export const MIN_DESCRIPTION = 60
export const MAX_TITLE = 60
export const MAX_PHOTOS = 20
export const LISTING_CURRENCY = "usd"

export type ListingPhoto = { id: string; url: string }
