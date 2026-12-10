import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { createMessageStep } from "./steps/create-message"
import { loadInquiryListingStep } from "./steps/load-inquiry-listing"
import { openInquiryStep } from "./steps/open-inquiry"

export type InquireTransactionInput = {
  // The guest
  customer_id: string
  listing_id: string
  body: string
}

// Transition "inquire" (docs/booking-architecture.md, 4.2): a guest writes to
// the host of a published listing before booking. Starts a transaction in
// state inquiry, or, when the guest already has an open inquiry about this
// listing, adds the message to it.
export const inquireTransactionWorkflow = createWorkflow(
  "inquire-transaction",
  (input: InquireTransactionInput) => {
    const listing = loadInquiryListingStep(
      transform({ input }, ({ input }) => ({
        listing_id: input.listing_id,
        customer_id: input.customer_id,
      }))
    )

    const transaction = openInquiryStep(
      transform({ input, listing }, ({ input, listing }) => ({
        customer_id: input.customer_id,
        provider_id: listing.provider_id,
        listing_id: listing.listing_id,
      }))
    )

    const message = createMessageStep(
      transform({ input, transaction }, ({ input, transaction }) => ({
        transaction_id: transaction.id,
        sender_role: "customer" as const,
        recipient_role: "provider" as const,
        body: input.body,
      }))
    )

    return new WorkflowResponse(
      transform({ transaction, message }, ({ transaction, message }) => ({
        id: transaction.id,
        created: transaction.created,
        message_id: message.id,
      }))
    )
  }
)
