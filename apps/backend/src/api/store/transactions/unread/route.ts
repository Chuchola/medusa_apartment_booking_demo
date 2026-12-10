import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { countUnread } from "../../../utils/transactions"

// How many messages the signed-in customer hasn't read, as guest (customer)
// and as host (provider)
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const unread = await countUnread(req.scope, req.auth_context.actor_id)
  res.json({ unread })
}
