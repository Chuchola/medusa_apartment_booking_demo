import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { sendTransactionMessageWorkflow } from "../../../../../workflows/transactions/send-message"
import { getThread } from "../../../../utils/transactions"
import type { StoreCreateTransactionMessageType } from "../../validators"

// The guest or the host writes in the conversation; returns it with the new
// message
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreCreateTransactionMessageType>,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  await sendTransactionMessageWorkflow(req.scope).run({
    input: {
      transaction_id: req.params.id,
      customer_id: customerId,
      body: req.validatedBody.body,
    },
  })

  const transaction = await getThread(req.scope, req.params.id, customerId)
  res.status(201).json({ transaction })
}
