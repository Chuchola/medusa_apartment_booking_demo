import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  updateCustomersWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"

import {
  SUBMITTABLE_STATUSES,
  MIN_DESCRIPTION,
  MIN_NIGHTLY_PRICE,
  PRODUCT_STATUS,
} from "../../modules/listing/constants"
import { updateListingStep } from "./steps/listing-records"
import { loadListingStep } from "./steps/load-listing"
import { nightlyPrice, type ListingRecord } from "./utils"

// What a listing still needs before review, as the wizard's step names
export const missingForReview = (listing: ListingRecord): string[] => {
  const missing: string[] = []
  const description = listing.product?.description ?? ""
  if (!listing.product?.title || description.length < MIN_DESCRIPTION) {
    missing.push("details")
  }
  if (
    !listing.address_1 ||
    !listing.city ||
    !listing.province ||
    !listing.postal_code
  ) {
    missing.push("location")
  }
  if ((nightlyPrice(listing) ?? 0) < MIN_NIGHTLY_PRICE) {
    missing.push("pricing")
  }
  if (!listing.photos?.length) {
    missing.push("photos")
  }
  return missing
}

const validateListingCompleteStep = createStep(
  "validate-listing-complete",
  async (listing: ListingRecord) => {
    const missing = missingForReview(listing)
    if (missing.length) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `The listing isn't complete: ${missing.join(", ")}`
      )
    }
    return new StepResponse(undefined)
  }
)

export type SubmitListingInput = {
  listing_id: string
  customer_id: string
}

// Sends a complete draft (or a fixed rejected listing) to moderation: the
// listing becomes pending, its product proposed. The host's metadata gets
// has_listing, which shows payouts in account settings.
export const submitListingWorkflow = createWorkflow(
  "submit-listing",
  (input: SubmitListingInput) => {
    const listing = loadListingStep({
      listing_id: input.listing_id,
      customer_id: input.customer_id,
      statuses: SUBMITTABLE_STATUSES,
    })

    validateListingCompleteStep(listing)

    updateListingStep(
      transform({ input }, ({ input }) => ({
        id: input.listing_id,
        data: {
          status: "pending",
          submitted_at: new Date(),
          reviewed_at: null,
          review_note: null,
        },
      }))
    )

    updateProductsWorkflow.runAsStep({
      input: transform({ listing }, ({ listing }) => ({
        selector: { id: listing.product!.id },
        update: { status: PRODUCT_STATUS.pending as never },
      })),
    })

    updateCustomersWorkflow.runAsStep({
      input: transform({ input, listing }, ({ input, listing }) => ({
        selector: { id: input.customer_id },
        update: {
          metadata: { ...(listing.customer?.metadata ?? {}), has_listing: true },
        },
      })),
    })

    return new WorkflowResponse({ id: input.listing_id })
  }
)
