import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { submitListingWorkflow } from "../../../../../workflows/listings/submit-listing"
import { getListing } from "../../../../utils/listings"

// Sends a complete draft (or a fixed rejected listing) to moderation
export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  await submitListingWorkflow(req.scope).run({
    input: { listing_id: req.params.id, customer_id: customerId },
  })

  const listing = await getListing(req.scope, req.params.id, { customerId })
  res.json({ listing })
}
