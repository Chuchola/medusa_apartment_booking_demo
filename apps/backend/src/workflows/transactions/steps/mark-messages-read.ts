import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { TRANSACTION_MODULE } from "../../../modules/transaction"
import type { Role } from "../../../modules/transaction/constants"
import type TransactionModuleService from "../../../modules/transaction/service"

export type MarkMessagesReadInput = {
  transaction_id: string
  // The reader: messages sent to this side become read
  role: Role
}

// Marks the unread messages sent to the reader as read now. Undoing it puts
// back exactly the messages this step marked.
export const markMessagesReadStep = createStep(
  "mark-messages-read",
  async (input: MarkMessagesReadInput, { container }) => {
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)

    const unread = await service.listMessages(
      {
        transaction_id: input.transaction_id,
        recipient_role: input.role,
        read_at: null,
      },
      { select: ["id"] }
    )
    const ids = unread.map((message) => message.id)
    if (ids.length) {
      await service.updateMessages({
        selector: { id: ids },
        data: { read_at: new Date() },
      })
    }

    return new StepResponse({ read: ids.length }, ids)
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return
    }
    const service: TransactionModuleService =
      container.resolve(TRANSACTION_MODULE)
    await service.updateMessages({
      selector: { id: ids },
      data: { read_at: null },
    })
  }
)
