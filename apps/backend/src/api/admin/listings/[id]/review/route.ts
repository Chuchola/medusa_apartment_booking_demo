import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { reviewListingWorkflow } from "../../../../../workflows/listings/review-listing"
import { getListing } from "../../../../utils/listings"
import type { AdminReviewListingType } from "../../validators"

// Approves or rejects a pending listing
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminReviewListingType>,
  res: MedusaResponse
) => {
  await reviewListingWorkflow(req.scope).run({
    input: { listing_id: req.params.id, ...req.validatedBody },
  })

  const listing = await getListing(req.scope, req.params.id, { withHost: true })
  res.json({ listing })
}
