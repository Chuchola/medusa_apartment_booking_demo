import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

import { syncListingStatusWorkflow } from "../workflows/listings/sync-listing-status"

// An admin may publish, reject or unpublish a listing's product on the
// Products page instead of the Listings page: keep the listing's status in step
export default async function listingProductStatusHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await syncListingStatusWorkflow(container).run({
    input: { product_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "product.updated",
}
