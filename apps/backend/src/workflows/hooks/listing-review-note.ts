import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { StepResponse } from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

import { LISTING_MODULE } from "../../modules/listing"
import type ListingModuleService from "../../modules/listing/service"

type ReviewFields = {
  id: string
  reviewed_at: Date | null
  review_note: string | null
}

// An admin may review a listing by changing its product's status on the
// product form instead of POST /admin/listings/:id/review. The listing then records the
// review: rejecting with a reason (additional_data.review_note, required by
// src/api/utils/require-review-note.ts) saves it as the note to the host;
// publishing a submitted listing clears the note. Other product updates
// leave the listing as it is.
updateProductsWorkflow.hooks.productsUpdated(
  async ({ products, additional_data }, { container }) => {
    const note =
      typeof additional_data?.review_note === "string"
        ? additional_data.review_note.trim()
        : ""

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "product",
      fields: [
        "id",
        "status",
        "listing.id",
        "listing.submitted_at",
        "listing.reviewed_at",
        "listing.review_note",
      ],
      filters: { id: products.map((product) => product.id) },
    })

    const previous: ReviewFields[] = []
    const updates: ReviewFields[] = []
    for (const product of data as {
      status: string
      listing?: (ReviewFields & { submitted_at: Date | null }) | null
    }[]) {
      const listing = product.listing
      if (!listing) {
        continue
      }
      // A submission newer than the last review is waiting for one
      const awaitingReview =
        !!listing.submitted_at &&
        (!listing.reviewed_at ||
          new Date(listing.submitted_at) > new Date(listing.reviewed_at))

      if (product.status === "rejected" && note) {
        updates.push({ id: listing.id, reviewed_at: new Date(), review_note: note })
      } else if (product.status === "published" && awaitingReview) {
        updates.push({ id: listing.id, reviewed_at: new Date(), review_note: null })
      } else {
        continue
      }
      previous.push({
        id: listing.id,
        reviewed_at: listing.reviewed_at,
        review_note: listing.review_note,
      })
    }

    if (!updates.length) {
      return new StepResponse(undefined, [] as ReviewFields[])
    }
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.updateListings(updates)
    return new StepResponse(undefined, previous)
  },
  async (previous, { container }) => {
    if (!previous?.length) {
      return
    }
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.updateListings(previous)
  }
)
