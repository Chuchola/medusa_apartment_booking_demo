import { z } from "@medusajs/framework/zod"

import { isIsoDate } from "../../../modules/listing/availability"
import { AMENITIES, PROPERTY_TYPES } from "../../../modules/listing/constants"

export const STAY_SORTS = [
  "recommended",
  "price-asc",
  "price-desc",
  "newest",
] as const

const isoDate = z
  .string()
  .refine(isIsoDate, { message: "Expected a date as YYYY-MM-DD" })

// A repeated query param arrives as an array, a single one as a string
const list = <T extends z.ZodTypeAny>(item: T) =>
  z.preprocess(
    (value) => (value === undefined || Array.isArray(value) ? value : [value]),
    z.array(item).max(20)
  )

// Public stay search. The params share their names with the storefront's
// /search URL. Dates filter only as a pair with check_out after check_in.
export const StoreGetStaysParams = z.object({
  // Destination or keyword: title, city, state or description
  q: z.string().trim().max(200).optional(),
  type: z.enum(PROPERTY_TYPES).optional(),
  amenities: list(z.enum(AMENITIES)).optional(),
  instant: z
    .preprocess((v) => v === "true" || v === true, z.boolean())
    .optional(),
  max_price: z.coerce.number().int().positive().optional(),
  guests: z.coerce.number().int().min(1).max(50).optional(),
  check_in: isoDate.optional(),
  check_out: isoDate.optional(),
  sort: z.enum(STAY_SORTS).default("recommended"),
  limit: z.coerce.number().int().min(1).max(60).default(12),
  offset: z.coerce.number().int().min(0).default(0),
})

export type StoreGetStaysParamsType = z.infer<typeof StoreGetStaysParams>
export type StaySort = (typeof STAY_SORTS)[number]
