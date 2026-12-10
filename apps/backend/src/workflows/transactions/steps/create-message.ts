import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { TRANSACTION_MODULE } from "../../../modules/transaction"
import type {
  MessageType,
  Role,
} from "../../../modules/transaction/constants"
import type TransactionModuleService from "../../../modules/transaction/service"

export type CreateMessageInput = {
  transaction_id: string
  sender_role: Role
  recipient_role: Role
  type?: MessageType
  body: string
}

// Adds a message to the transaction's thread. Not a transition: the state
// stays as it is, and any state, final ones included, takes messages.
export const createMessageStep = createStep(
  "create-message",
  async (input: CreateMessageInput, { container }) => {
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)

    const message = await service.createMessages({
      transaction_id: input.transaction_id,
      sender_role: input.sender_role,
      recipient_role: input.recipient_role,
      type: input.type ?? "text",
      body: input.body,
    })

    return new StepResponse(message, message.id)
  },
  async (messageId, { container }) => {
    if (!messageId) {
      return
    }
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)
    await service.deleteMessages(messageId)
  }
)
