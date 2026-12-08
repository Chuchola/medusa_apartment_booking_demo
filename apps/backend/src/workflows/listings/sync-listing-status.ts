import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import type { ListingStatus } from "../../modules/listing/constants"
import { updateListingStep } from "./steps/listing-records"

export type SyncListingStatusInput = {
  product_id: string
}

// The listing status a product status change in the admin stands for.
// Moderation normally goes through the Listings page, but an admin can also
// change the product's status on the Products page; this keeps the listing
// (what the host sees in Your listings) in step with it.
const listingStatusFor = (
  productStatus: string,
  current: ListingStatus
): ListingStatus | null => {
  switch (productStatus) {
    case "published":
      return "published"
    case "proposed":
      return "pending"
    case "rejected":
      return "rejected"
    case "draft":
      // Unpublishing a live listing hides it; anything else goes back to draft
      return current === "published" || current === "closed" ? "closed" : "draft"
    default:
      return null
  }
}

const planListingSyncStep = createStep(
  "plan-listing-sync",
  async (input: SyncListingStatusInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "product",
      fields: ["id", "status", "listing.id", "listing.status"],
      filters: { id: input.product_id },
    })
    const product = data[0] as
      | { status: string; listing?: { id: string; status: ListingStatus } | null }
      | undefined
    const listing = product?.listing
    if (!product || !listing) {
      return new StepResponse(null)
    }

    const status = listingStatusFor(product.status, listing.status)
    if (!status || status === listing.status) {
      return new StepResponse(null)
    }

    const reviewed = status === "published" || status === "rejected"
    return new StepResponse({
      id: listing.id,
      data: {
        status,
        ...(reviewed && listing.status === "pending"
          ? { reviewed_at: new Date() }
          : {}),
      },
    })
  }
)

// Sets the listing's status from its product's status, when they disagree
export const syncListingStatusWorkflow = createWorkflow(
  "sync-listing-status",
  (input: SyncListingStatusInput) => {
    const plan = planListingSyncStep(input)

    when({ plan }, ({ plan }) => !!plan).then(() => {
      updateListingStep(transform({ plan }, ({ plan }) => plan!))
    })

    return new WorkflowResponse(plan)
  }
)
