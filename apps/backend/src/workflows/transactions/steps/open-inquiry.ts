import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { TRANSACTION_MODULE } from "../../../modules/transaction"
import type TransactionModuleService from "../../../modules/transaction/service"

export type OpenInquiryInput = {
  customer_id: string
  provider_id: string
  listing_id: string
}

// The guest's open inquiry about the listing, or a new one: the transition
// "inquire" (from no state to inquiry), written to the history. A guest has
// one open inquiry per listing; writing again adds to it.
export const openInquiryStep = createStep(
  "open-inquiry",
  async (input: OpenInquiryInput, { container }) => {
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)

    const [open] = await service.listTransactions(
      {
        customer_id: input.customer_id,
        listing_id: input.listing_id,
        state: "inquiry",
      },
      { take: 1 }
    )
    if (open) {
      return new StepResponse({ id: open.id, created: false }, null)
    }

    const transaction = await service.createTransactions({
      customer_id: input.customer_id,
      provider_id: input.provider_id,
      listing_id: input.listing_id,
      state: "inquiry",
      version: 1,
    })
    await service.createTransitions({
      transaction_id: transaction.id,
      from: null,
      to: "inquiry",
      transition: "inquire",
      actor: "customer",
    })

    return new StepResponse(
      { id: transaction.id, created: true },
      transaction.id
    )
  },
  // Only a transaction this step created is removed (with its history)
  async (createdId, { container }) => {
    if (!createdId) {
      return
    }
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)
    await service.deleteTransactions(createdId)
  }
)
