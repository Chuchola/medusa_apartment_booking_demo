import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { createMessageStep } from "./steps/create-message"
import { loadTransactionPartyStep } from "./steps/load-transaction-party"
import { markMessagesReadStep } from "./steps/mark-messages-read"

export type SendTransactionMessageInput = {
  transaction_id: string
  // The sender: the transaction's guest or host
  customer_id: string
  body: string
}

// The guest or the host writes in the transaction's thread. Not a
// transition: the state doesn't change and nothing is written to the
// history, so it works in any state, final ones included (4.3). Replying
// also means the sender has read what was sent to them.
export const sendTransactionMessageWorkflow = createWorkflow(
  "send-transaction-message",
  (input: SendTransactionMessageInput) => {
    const party = loadTransactionPartyStep(
      transform({ input }, ({ input }) => ({
        transaction_id: input.transaction_id,
        customer_id: input.customer_id,
      }))
    )

    markMessagesReadStep(
      transform({ party }, ({ party }) => ({
        transaction_id: party.transaction_id,
        role: party.role,
      }))
    )

    const message = createMessageStep(
      transform({ input, party }, ({ input, party }) => ({
        transaction_id: party.transaction_id,
        sender_role: party.role,
        recipient_role:
          party.role === "customer"
            ? ("provider" as const)
            : ("customer" as const),
        body: input.body,
      }))
    )

    return new WorkflowResponse(message)
  }
)
