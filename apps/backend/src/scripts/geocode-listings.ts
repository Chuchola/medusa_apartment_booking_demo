import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { LISTING_MODULE } from "../modules/listing"
import { geocodeArea, offsetFor } from "../modules/listing/geocode"
import type ListingModuleService from "../modules/listing/service"

// Sets map pins for listings saved before pins existed (or whose lookup
// failed). New location edits get theirs in the update-listing workflow.
// Run: pnpm exec medusa exec ./src/scripts/geocode-listings.ts
export default async function geocodeListings({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service: ListingModuleService = container.resolve(LISTING_MODULE)

  const listings = await service.listListings(
    { latitude: null },
    { select: ["id", "city", "province", "postal_code"] }
  )
  const located = listings.filter((l) => l.city || l.postal_code)
  logger.info(`Listings without a map pin: ${located.length}`)

  for (const [i, listing] of located.entries()) {
    // Nominatim's usage policy: at most one request a second
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, 1100))
    const found = await geocodeArea(listing)
    if (!found) {
      logger.warn(`No pin for ${listing.id} (${listing.city}, ${listing.province})`)
      continue
    }
    await service.updateListings({ id: listing.id, ...offsetFor(listing.id, found) })
    logger.info(`Pinned ${listing.id} (${listing.city}, ${listing.province})`)
  }
}
