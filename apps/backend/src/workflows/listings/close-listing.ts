import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

import { PRODUCT_STATUS } from "../../modules/listing/constants"
import { updateListingStep } from "./steps/listing-records"
import { loadListingStep } from "./steps/load-listing"

export type CloseListingInput = {
  listing_id: string
  customer_id: string
  // true closes a published listing, false reopens a closed one
  closed: boolean
}

// The host hides a published listing from search and booking, or opens it
// again. Reopening needs no review: the content didn't change while closed.
export const closeListingWorkflow = createWorkflow(
  "close-listing",
  (input: CloseListingInput) => {
    const listing = loadListingStep(
      transform({ input }, ({ input }) => ({
        listing_id: input.listing_id,
        customer_id: input.customer_id,
        statuses: [input.closed ? ("published" as const) : ("closed" as const)],
      }))
    )

    const status = transform({ input }, ({ input }) =>
      input.closed ? ("closed" as const) : ("published" as const)
    )

    updateListingStep(
      transform({ input, status }, ({ input, status }) => ({
        id: input.listing_id,
        data: { status },
      }))
    )

    updateProductsWorkflow.runAsStep({
      input: transform({ listing, status }, ({ listing, status }) => ({
        selector: { id: listing.product!.id },
        update: { status: PRODUCT_STATUS[status] as never },
      })),
    })

    return new WorkflowResponse({ id: input.listing_id, status })
  }
)
