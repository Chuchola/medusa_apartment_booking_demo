import { z } from "@medusajs/framework/zod"

import { LISTING_STATUSES } from "../../../modules/listing/constants"

export const AdminGetListingsParams = z.object({
  status: z.enum(LISTING_STATUSES).optional(),
  // The listing of one product (the Listing section of the product page in apps/dashboard)
  product_id: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})

export type AdminGetListingsParamsType = z.infer<typeof AdminGetListingsParams>

// Approve publishes the listing; reject sends it back with a note for the host
export const AdminReviewListing = z
  .object({
    decision: z.enum(["approve", "reject"]),
    note: z.string().trim().max(1000).nullable().optional(),
  })
  .refine((body) => body.decision === "approve" || !!body.note, {
    message: "Tell the host what to fix when rejecting.",
    path: ["note"],
  })

export type AdminReviewListingType = z.infer<typeof AdminReviewListing>
