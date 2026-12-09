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

// Listings for moderation, filtered by status or by product; oldest
// submissions first, so the review queue is worked in order
export const GET = async (
  req: AuthenticatedMedusaRequest<unknown, AdminGetListingsParamsType>,
  res: MedusaResponse
) => {
  const { status, product_id, limit, offset } = req.validatedQuery
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  // Status and product live on the product, so matching listings are found
  // through their products
  const filters: Record<string, unknown> = {}
  if (status || product_id) {
    const { data: products } = await query.graph({
      entity: "product",
      fields: ["listing.id"],
      filters: {
        ...(status ? { status } : {}),
        ...(product_id ? { id: product_id } : {}),
      },
    })
    const ids = (products as { listing?: { id: string } | null }[])
      .map((product) => product.listing?.id)
      .filter((id): id is string => !!id)
    if (!ids.length) {
      res.json({ listings: [], count: 0, limit, offset })
      return
    }
    filters.id = ids
  }

  const { data, metadata } = await query.graph({
    entity: "listing",
    fields: LISTING_FIELDS,
    filters,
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
