import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export type LoadInquiryListingInput = {
  listing_id: string
  customer_id: string
}

export type InquiryListing = {
  listing_id: string
  // The host, who answers the guest
  provider_id: string
}

// The listing a guest writes about: it must be published, and the guest
// can't be its host (rules 5.1 of docs/booking-architecture.md)
export const loadInquiryListingStep = createStep(
  "load-inquiry-listing",
  async (input: LoadInquiryListingInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)

    const { data } = await query.graph({
      entity: "listing",
      fields: ["id", "product.status", "customer.id"],
      filters: { id: input.listing_id },
    })
    const listing = data[0] as
      | {
          id: string
          product?: { status: string } | null
          customer?: { id: string } | null
        }
      | undefined

    if (
      !listing ||
      listing.product?.status !== "published" ||
      !listing.customer?.id
    ) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Listing with id: ${input.listing_id} was not found`
      )
    }

    if (listing.customer.id === input.customer_id) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Hosts can't message themselves about their own listing"
      )
    }

    return new StepResponse<InquiryListing>({
      listing_id: listing.id,
      provider_id: listing.customer.id,
    })
  }
)
