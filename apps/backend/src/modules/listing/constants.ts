// Values shared by the data model, the validators and the workflows. The
// storefront wizard (apps/storefront/src/modules/listings/data.ts) mirrors them.

// A listing's status is its product's status: draft (being written, or
// closed by the host), proposed (in review), published (in search and
// bookable), rejected (sent back with a note).
export const LISTING_STATUSES = [
  "draft",
  "proposed",
  "published",
  "rejected",
] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]

// The host may change these. A listing in review is locked until it is
// reviewed. Changes to a published listing apply right away.
export const EDITABLE_STATUSES: ListingStatus[] = [
  "draft",
  "rejected",
  "published",
]

// These can be sent to moderation. A closed listing is a draft again, so
// opening it again goes through review too.
export const SUBMITTABLE_STATUSES: ListingStatus[] = ["draft", "rejected"]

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

// seeded: a photo of a seeded listing, a file kept in the repo (static) that
// deleting the photo or the listing leaves in place
export type ListingPhoto = { id: string; url: string; seeded?: boolean }

// Availability: the nights hosted every week (0 = Sunday … 6 = Saturday, as
// Date#getDay), how far ahead guests can book and how much notice the host
// needs. Exceptions are date ranges that open or close nights against the
// weekly ones.
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const
export const BOOKING_WINDOW_MONTHS = [3, 6, 12] as const
export const ADVANCE_NOTICE_DAYS = [0, 1, 2, 7] as const
export const EXCEPTION_TYPES = ["available", "unavailable"] as const
export type ExceptionType = (typeof EXCEPTION_TYPES)[number]
export const MAX_EXCEPTIONS = 100
export const MAX_EXCEPTION_NOTE = 200
