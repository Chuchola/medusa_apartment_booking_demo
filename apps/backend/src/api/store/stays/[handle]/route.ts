import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getStay } from "../../../utils/stays"

// One published stay (the storefront's stay page)
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  res.json({ stay: await getStay(req.scope, req.params.handle) })
}
