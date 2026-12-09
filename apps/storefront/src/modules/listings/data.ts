import type { IconName } from "@modules/layout/components/icon"

// "Post a new listing" wizard content, ported from design/pug/components/listing/wizard.pug.
// Allowed values mirror apps/backend/src/modules/listing/constants.ts.

export type StepKey = "details" | "location" | "amenities" | "pricing" | "rules" | "availability" | "photos"

export const LISTING_STEPS: {
  key: StepKey
  label: string
  icon: IconName
  title: string
  text: string
}[] = [
  { key: "details", label: "Details", icon: "home", title: "Describe your place", text: "The title and description are the first things travelers read." },
  { key: "location", label: "Location", icon: "pin", title: "Where is it?", text: "Guests see the approximate area until they book. The exact address is shared after confirmation." },
  { key: "amenities", label: "Amenities", icon: "sparkles", title: "What does it offer?", text: "Pick everything guests can use. Amenities power the search filters." },
  { key: "pricing", label: "Pricing", icon: "cash", title: "Set your price", text: "Prices are per night in US dollars. You can change them any time." },
  { key: "rules", label: "Booking rules", icon: "clock", title: "How guests book", text: "Check-in times, minimum stay and the cancellation policy shown at checkout." },
  { key: "availability", label: "Availability", icon: "calendar", title: "When can guests stay?", text: "Pick the nights you host every week, then block the dates you're away. You can change the calendar any time after publishing." },
  { key: "photos", label: "Photos", icon: "camera", title: "Add photos", text: "Listings with 5 or more bright, horizontal photos get the most requests." },
]

export type Choice = { value: string; label: string; text: string; icon?: IconName }

export const LISTING_TYPES: Choice[] = [
  { value: "cottage", label: "Countryside cottage", text: "A cabin or cottage in the woods or fields", icon: "home" },
  { value: "aframe", label: "A-frame cabin", text: "Steep roof, open loft, big windows", icon: "aFrame" },
  { value: "glamping", label: "Glamping / Geodome", text: "Dome, safari tent or treehouse", icon: "tent" },
  { value: "barnhouse", label: "Barnhouse", text: "A converted barn or modern farmhouse", icon: "tree" },
]

export const LISTING_AMENITIES: [IconName, string][] = [
  ["hotTub", "Hot tub"], ["fire", "Fireplace"], ["wifi", "Wi-Fi"], ["bolt", "EV charger"], ["paw", "Pet-friendly"], ["water", "Lake or river access"],
  ["coffee", "Full kitchen"], ["fire", "Firepit"], ["home", "Washer & dryer"], ["key", "Self check-in"], ["tree", "Hiking trail"], ["bed", "Workspace"],
]

export const BOOKING_MODES: Choice[] = [
  { value: "request", label: "Request to book", text: "You accept or decline each request within 24 hours.", icon: "chat" },
  { value: "instant", label: "Instant book", text: "Guests book available dates right away.", icon: "bolt" },
]

export const CANCEL_POLICIES: Choice[] = [
  { value: "flexible", label: "Flexible", text: "Full refund up to 24 hours before check-in." },
  { value: "moderate", label: "Moderate", text: "Full refund up to 5 days before check-in." },
  { value: "strict", label: "Strict", text: "50% refund up to 14 days before check-in." },
]

export const CHECK_IN_TIMES = ["2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"]
export const CHECK_OUT_TIMES = ["10:00 AM", "11:00 AM", "12:00 PM"]
export const MIN_NIGHTS = [1, 2, 3, 5, 7]

export const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"]

// Availability: weekdays as Date#getDay (0 = Sunday)
export const WEEKDAYS: [short: string, plural: string][] = [
  ["Sun", "Sundays"], ["Mon", "Mondays"], ["Tue", "Tuesdays"], ["Wed", "Wednesdays"], ["Thu", "Thursdays"], ["Fri", "Fridays"], ["Sat", "Saturdays"],
]
export const BOOKING_WINDOWS: [months: number, label: string][] = [[3, "3 months"], [6, "6 months"], [12, "12 months"]]
export const ADVANCE_NOTICE: [days: number, label: string][] = [[0, "Same day"], [1, "1 day"], [2, "2 days"], [7, "7 days"]]
export const MAX_EXCEPTIONS = 100
export const MAX_EXCEPTION_NOTE = 200

export const HOST_FEE = 0.03
export const MIN_PRICE = 50
export const MAX_PRICE = 5000
export const MIN_DESCRIPTION = 60
export const MAX_TITLE = 60
export const MAX_PHOTOS = 20
