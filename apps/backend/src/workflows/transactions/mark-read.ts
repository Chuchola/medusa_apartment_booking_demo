import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { loadTransactionPartyStep } from "./steps/load-transaction-party"
import { markMessagesReadStep } from "./steps/mark-messages-read"

export type MarkTransactionReadInput = {
  transaction_id: string
  // The reader: the transaction's guest or host
  customer_id: string
}

// The guest or the host opened the thread: what was sent to them is read
export const markTransactionReadWorkflow = createWorkflow(
  "mark-transaction-read",
  (input: MarkTransactionReadInput) => {
    const party = loadTransactionPartyStep(
      transform({ input }, ({ input }) => ({
        transaction_id: input.transaction_id,
        customer_id: input.customer_id,
      }))
    )

    const result = markMessagesReadStep(
      transform({ party }, ({ party }) => ({
        transaction_id: party.transaction_id,
        role: party.role,
      }))
    )

    return new WorkflowResponse(result)
  }
)
