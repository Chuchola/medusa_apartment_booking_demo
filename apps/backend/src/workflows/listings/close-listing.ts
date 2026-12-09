import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

import { loadListingStep } from "./steps/load-listing"

export type CloseListingInput = {
  listing_id: string
  customer_id: string
}

// The host hides a published listing from search and booking: its product
// goes back to draft. To open it again the host submits it for review.
export const closeListingWorkflow = createWorkflow(
  "close-listing",
  (input: CloseListingInput) => {
    const listing = loadListingStep(
      transform({ input }, ({ input }) => ({
        listing_id: input.listing_id,
        customer_id: input.customer_id,
        statuses: ["published" as const],
      }))
    )

    updateProductsWorkflow.runAsStep({
      input: transform({ listing }, ({ listing }) => ({
        selector: { id: listing.product!.id },
        update: { status: "draft" as never },
      })),
    })

    return new WorkflowResponse({ id: input.listing_id, status: "draft" as const })
  }
)
