import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { searchStays } from "../../utils/stays"
import type { StoreGetStaysParamsType } from "./validators"

// Public search over published stays (the storefront's /search page)
export const GET = async (
  req: MedusaRequest<unknown, StoreGetStaysParamsType>,
  res: MedusaResponse
) => {
  res.json(await searchStays(req.scope, req.validatedQuery))
}
