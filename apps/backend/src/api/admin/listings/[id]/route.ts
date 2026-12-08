import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { getListing } from "../../../utils/listings"

export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const listing = await getListing(req.scope, req.params.id, { withHost: true })
  res.json({ listing })
}
