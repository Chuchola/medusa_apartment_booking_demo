import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { deleteListingWorkflow } from "../../../../workflows/listings/delete-listing"
import { updateListingWorkflow } from "../../../../workflows/listings/update-listing"
import { getListing } from "../../../utils/listings"
import type { StoreUpdateListingType } from "../validators"

// One of the host's listings
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const listing = await getListing(req.scope, req.params.id, {
    customerId: req.auth_context.actor_id,
  })
  res.json({ listing })
}

// Saves a wizard step; a listing in review is locked
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreUpdateListingType>,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  await updateListingWorkflow(req.scope).run({
    input: {
      listing_id: req.params.id,
      customer_id: customerId,
      data: req.validatedBody,
    },
  })

  const listing = await getListing(req.scope, req.params.id, { customerId })
  res.json({ listing })
}

// Deletes the listing with its product and photos
export const DELETE = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  await deleteListingWorkflow(req.scope).run({
    input: { listing_id: req.params.id, customer_id: req.auth_context.actor_id },
  })
  res.json({ id: req.params.id, object: "listing", deleted: true })
}
