import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { inquireTransactionWorkflow } from "../../../workflows/transactions/inquire"
import { getThread, listInbox } from "../../utils/transactions"
import type {
  StoreCreateTransactionType,
  StoreGetTransactionsParamsType,
} from "./validators"

// The signed-in customer's conversations: as guest (role=customer, the
// default) or as host (role=provider)
export const GET = async (
  req: AuthenticatedMedusaRequest<unknown, StoreGetTransactionsParamsType>,
  res: MedusaResponse
) => {
  const transactions = await listInbox(
    req.scope,
    req.auth_context.actor_id,
    req.validatedQuery.role
  )
  res.json({ transactions, count: transactions.length })
}

// A guest writes to the host of a listing: starts an inquiry (201), or adds
// to the guest's open inquiry about it (200)
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreCreateTransactionType>,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  const { result } = await inquireTransactionWorkflow(req.scope).run({
    input: { ...req.validatedBody, customer_id: customerId },
  })

  const transaction = await getThread(req.scope, result.id, customerId)
  res.status(result.created ? 201 : 200).json({ transaction })
}
