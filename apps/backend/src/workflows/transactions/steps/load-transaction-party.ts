import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { TRANSACTION_MODULE } from "../../../modules/transaction"
import type TransactionModuleService from "../../../modules/transaction/service"

export type LoadTransactionPartyInput = {
  transaction_id: string
  customer_id: string
}

export type TransactionParty = {
  transaction_id: string
  // Which side of the deal the customer is on
  role: "customer" | "provider"
}

// The transaction and the signed-in customer's side of it: its guest or its
// host. Anyone else reads it as not found.
export const loadTransactionPartyStep = createStep(
  "load-transaction-party",
  async (input: LoadTransactionPartyInput, { container }) => {
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)

    const [transaction] = await service.listTransactions(
      { id: input.transaction_id },
      { take: 1 }
    )
    const role =
      transaction?.customer_id === input.customer_id
        ? "customer"
        : transaction?.provider_id === input.customer_id
          ? "provider"
          : null

    if (!transaction || !role) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Transaction with id: ${input.transaction_id} was not found`
      )
    }

    return new StepResponse<TransactionParty>({
      transaction_id: transaction.id,
      role,
    })
  }
)
