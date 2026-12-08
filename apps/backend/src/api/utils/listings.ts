import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

import {
  LISTING_FIELDS,
  serializeListing,
  type ListingRecord,
} from "../../workflows/listings/utils"
import { missingForReview } from "../../workflows/listings/submit-listing"

// Reads shared by the store (host) and admin (moderation) listing routes

const withMissing = (listing: ListingRecord, withHost = false) => ({
  ...serializeListing(listing, { withHost }),
  // Wizard steps still to fill before the listing can be submitted
  missing: missingForReview(listing),
})

export const getListing = async (
  scope: MedusaContainer,
  id: string,
  { customerId, withHost = false }: { customerId?: string; withHost?: boolean }
) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "listing",
    fields: LISTING_FIELDS,
    filters: { id },
  })
  const listing = data[0] as unknown as ListingRecord | undefined

  if (!listing || (customerId && listing.customer?.id !== customerId)) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Listing with id: ${id} was not found`
    )
  }
  return withMissing(listing, withHost)
}

// The host's listings, newest first
export const listHostListings = async (
  scope: MedusaContainer,
  customerId: string
) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({
    entity: "customer",
    fields: ["listings.id"],
    filters: { id: customerId },
  })
  const linked = (customers[0] as { listings?: ({ id: string } | null)[] })
    ?.listings
  const ids = (linked ?? [])
    .filter((l): l is { id: string } => !!l)
    .map((l) => l.id)
  if (!ids.length) {
    return []
  }

  const { data } = await query.graph({
    entity: "listing",
    fields: LISTING_FIELDS,
    filters: { id: ids },
    pagination: { order: { created_at: "DESC" } },
  })
  return (data as unknown as ListingRecord[]).map((l) => withMissing(l))
}
