import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { closeListingWorkflow } from "../../../../../workflows/listings/close-listing"
import { getListing } from "../../../../utils/listings"

// Hides a published listing from search and booking (its product becomes a
// draft); opening it again means submitting it for review
export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  await closeListingWorkflow(req.scope).run({
    input: { listing_id: req.params.id, customer_id: customerId },
  })

  const listing = await getListing(req.scope, req.params.id, { customerId })
  res.json({ listing })
}
