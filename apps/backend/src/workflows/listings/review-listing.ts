import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

import { updateListingStep } from "./steps/listing-records"
import { loadListingStep } from "./steps/load-listing"

export type ReviewListingInput = {
  listing_id: string
  decision: "approve" | "reject"
  // Shown to the host; required when rejecting
  note?: string | null
}

// Moderation by an admin user: approving publishes the listing (its product
// shows in search and on the store), rejecting sends it back to the host
// with a note. Only listings in review (proposed) can be reviewed.
export const reviewListingWorkflow = createWorkflow(
  "review-listing",
  (input: ReviewListingInput) => {
    const listing = loadListingStep({
      listing_id: input.listing_id,
      statuses: ["proposed"],
    })

    const status = transform({ input }, ({ input }) =>
      input.decision === "approve" ? ("published" as const) : ("rejected" as const)
    )

    updateListingStep(
      transform({ input, status }, ({ input, status }) => ({
        id: input.listing_id,
        data: {
          reviewed_at: new Date(),
          review_note: input.note?.trim() || null,
        },
      }))
    )

    updateProductsWorkflow.runAsStep({
      input: transform({ listing, status }, ({ listing, status }) => ({
        selector: { id: listing.product!.id },
        update: { status: status as never },
      })),
    })

    return new WorkflowResponse({ id: input.listing_id, status })
  }
)
