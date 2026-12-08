import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { createListingWorkflow } from "../../../workflows/listings/create-listing"
import { getListing, listHostListings } from "../../utils/listings"
import type { StoreCreateListingType } from "./validators"

// The signed-in host's listings, any status
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const listings = await listHostListings(req.scope, req.auth_context.actor_id)
  res.json({ listings, count: listings.length })
}

// Starts a draft listing (wizard step 1)
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreCreateListingType>,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  const { result } = await createListingWorkflow(req.scope).run({
    input: { ...req.validatedBody, customer_id: customerId },
  })

  const listing = await getListing(req.scope, result.id, { customerId })
  res.status(201).json({ listing })
}
