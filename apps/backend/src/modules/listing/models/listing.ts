import { model } from "@medusajs/framework/utils"

import {
  BOOKING_MODES,
  CANCELLATION_POLICIES,
  LISTING_STATUSES,
  PROPERTY_TYPES,
} from "../constants"

// A stay posted by a host (any customer). The linked product holds the title,
// description, photos and nightly price, so search, the product page and the
// cart keep working; this record holds everything a product has no field for.
// The product's status mirrors `status`: draft, proposed (pending review),
// published, rejected.
const Listing = model.define("listing", {
  id: model.id({ prefix: "lst" }).primaryKey(),
  status: model.enum([...LISTING_STATUSES]).default("draft"),

  // Details
  property_type: model.enum([...PROPERTY_TYPES]),
  guests: model.number().default(2),
  bedrooms: model.number().default(1),
  beds: model.number().default(1),
  baths: model.number().default(1),

  // Location: guests see only city and state until they book
  address_1: model.text().nullable(),
  address_2: model.text().nullable(),
  city: model.text().nullable(),
  province: model.text().nullable(),
  postal_code: model.text().nullable(),

  // Amenities: labels, e.g. ["Hot tub", "Wi-Fi"]
  amenities: model.json().nullable(),

  // Pricing (the nightly price is the product variant's USD price)
  cleaning_fee: model.number().nullable(),
  booking_mode: model.enum([...BOOKING_MODES]).default("request"),

  // Booking rules
  check_in_time: model.text().default("3:00 PM"),
  check_out_time: model.text().default("11:00 AM"),
  min_nights: model.number().default(2),
  cancellation_policy: model.enum([...CANCELLATION_POLICIES]).default("flexible"),
  house_rules: model.text().nullable(),

  // Photos in display order, the first is the cover: [{ id: file id, url }]
  photos: model.json().nullable(),

  // Moderation
  submitted_at: model.dateTime().nullable(),
  reviewed_at: model.dateTime().nullable(),
  review_note: model.text().nullable(),
})

export default Listing
