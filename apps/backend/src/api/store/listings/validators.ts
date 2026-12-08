import { z } from "@medusajs/framework/zod"

import {
  AMENITIES,
  BOOKING_MODES,
  CANCELLATION_POLICIES,
  CHECK_IN_TIMES,
  CHECK_OUT_TIMES,
  MAX_PHOTOS,
  MAX_PRICE,
  MAX_TITLE,
  MIN_NIGHTLY_PRICE,
  MIN_NIGHTS,
  PROPERTY_TYPES,
  US_STATES,
} from "../../../modules/listing/constants"

const count = (min: number, max: number) => z.number().int().min(min).max(max)
const text = (max: number) => z.string().trim().min(1).max(max)

// Wizard step 1 (details): starts the draft
export const StoreCreateListing = z
  .object({
    title: text(MAX_TITLE),
    property_type: z.enum(PROPERTY_TYPES),
    description: z.string().trim().max(5000).optional(),
    guests: count(1, 16).optional(),
    bedrooms: count(0, 10).optional(),
    beds: count(1, 16).optional(),
    baths: count(1, 8).optional(),
  })
  .strict()

export type StoreCreateListingType = z.infer<typeof StoreCreateListing>

// Any wizard step of a draft; only the fields sent change
export const StoreUpdateListing = StoreCreateListing.partial()
  .extend({
    // Location
    address_1: text(200).optional(),
    address_2: z.string().trim().max(100).nullable().optional(),
    city: text(100).optional(),
    province: z.enum(US_STATES).optional(),
    postal_code: z
      .string()
      .regex(/^\d{5}$/, "Enter a 5-digit ZIP code.")
      .optional(),
    // Amenities
    amenities: z.array(z.enum(AMENITIES)).max(AMENITIES.length).optional(),
    // Pricing, whole US dollars
    price: count(MIN_NIGHTLY_PRICE, MAX_PRICE).optional(),
    cleaning_fee: count(0, MAX_PRICE).nullable().optional(),
    booking_mode: z.enum(BOOKING_MODES).optional(),
    // Booking rules
    check_in_time: z.enum(CHECK_IN_TIMES).optional(),
    check_out_time: z.enum(CHECK_OUT_TIMES).optional(),
    min_nights: z
      .number()
      .int()
      .refine((n) => (MIN_NIGHTS as readonly number[]).includes(n), {
        message: `Choose ${MIN_NIGHTS.join(", ")} nights.`,
      })
      .optional(),
    cancellation_policy: z.enum(CANCELLATION_POLICIES).optional(),
    house_rules: z.string().trim().max(2000).nullable().optional(),
    // Photos: ids in the new order, the first is the cover; ids left out are deleted
    photo_ids: z.array(z.string().min(1)).max(MAX_PHOTOS).optional(),
  })
  .strict()

export type StoreUpdateListingType = z.infer<typeof StoreUpdateListing>

// The storefront scales photos in the browser, so they arrive well under this
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

const SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) =>
    b
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) =>
    b.subarray(0, 4).toString("ascii") === "RIFF" &&
    b.subarray(8, 12).toString("ascii") === "WEBP",
}

// One base64 photo whose bytes match its declared type
export const StoreAddListingPhoto = z
  .object({
    mime_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
    content: z
      .string()
      .min(1)
      .max(Math.ceil(MAX_PHOTO_BYTES / 3) * 4, "The photo is larger than 5 MB.")
      .regex(/^[A-Za-z0-9+/]+={0,2}$/, "The photo must be base64 encoded."),
  })
  .refine(
    ({ mime_type, content }) =>
      SIGNATURES[mime_type](Buffer.from(content.slice(0, 24), "base64")),
    { message: "The file is not a JPEG, PNG or WebP image.", path: ["content"] }
  )

export type StoreAddListingPhotoType = z.infer<typeof StoreAddListingPhoto>
