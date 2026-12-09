import { model } from "@medusajs/framework/utils"

import { BOOKING_MODES, CANCELLATION_POLICIES, PROPERTY_TYPES } from "../constants"
import AvailabilityException from "./availability-exception"

// A stay posted by a host (any customer). The linked product holds the title,
// description, photos, nightly price and the status (draft, proposed,
// published, rejected), so search, the product page and the cart keep
// working; this record holds everything a product has no field for.
const Listing = model
  .define("listing", {
    id: model.id({ prefix: "lst" }).primaryKey(),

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
    // Map pin: the approximate spot of city, state and ZIP (never the street),
    // set when the location is saved; null until then or if lookup failed
    latitude: model.float().nullable(),
    longitude: model.float().nullable(),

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

    // Availability: weekdays hosted every week (0 = Sunday … 6 = Saturday;
    // null means every night), how far ahead guests can book, and the notice
    // the host needs before a guest arrives. Exceptions override the weekdays.
    hosted_weekdays: model.json().nullable(),
    booking_window_months: model.number().default(6),
    advance_notice_days: model.number().default(1),
    availability_exceptions: model.hasMany(() => AvailabilityException, {
      mappedBy: "listing",
    }),

    // Photos in display order, the first is the cover: [{ id: file id, url }]
    photos: model.json().nullable(),

    // Moderation
    submitted_at: model.dateTime().nullable(),
    reviewed_at: model.dateTime().nullable(),
    review_note: model.text().nullable(),
  })
  .cascades({ delete: ["availability_exceptions"] })

export default Listing
