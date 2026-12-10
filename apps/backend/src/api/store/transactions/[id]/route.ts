import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { getThread } from "../../../utils/transactions"

// One conversation with its messages, for its guest or its host
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const transaction = await getThread(
    req.scope,
    req.params.id,
    req.auth_context.actor_id
  )
  res.json({ transaction })
}
