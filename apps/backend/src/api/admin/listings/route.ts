import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { missingForReview } from "../../../workflows/listings/submit-listing"
import {
  LISTING_FIELDS,
  serializeListing,
  type ListingRecord,
} from "../../../workflows/listings/utils"
import type { AdminGetListingsParamsType } from "./validators"

// Listings for moderation, filtered by status; oldest submissions first, so
// the review queue is worked in order
export const GET = async (
  req: AuthenticatedMedusaRequest<unknown, AdminGetListingsParamsType>,
  res: MedusaResponse
) => {
  const { status, limit, offset } = req.validatedQuery
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data, metadata } = await query.graph({
    entity: "listing",
    fields: LISTING_FIELDS,
    filters: status ? { status } : {},
    pagination: {
      skip: offset,
      take: limit,
      order: { submitted_at: "ASC", created_at: "DESC" },
    },
  })

  res.json({
    listings: (data as unknown as ListingRecord[]).map((listing) => ({
      ...serializeListing(listing, { withHost: true }),
      missing: missingForReview(listing),
    })),
    count: metadata?.count ?? data.length,
    limit,
    offset,
  })
}
