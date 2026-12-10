import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { markTransactionReadWorkflow } from "../../../../../workflows/transactions/mark-read"
import { getThread } from "../../../../utils/transactions"

// The viewer opened the conversation: messages sent to them become read
export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  await markTransactionReadWorkflow(req.scope).run({
    input: { transaction_id: req.params.id, customer_id: customerId },
  })

  const transaction = await getThread(req.scope, req.params.id, customerId)
  res.json({ transaction })
}
