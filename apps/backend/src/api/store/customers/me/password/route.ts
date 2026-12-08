import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { updateCustomerPasswordWorkflow } from "../../../../../workflows/update-customer-password"
import type { StoreUpdateCustomerPasswordType } from "./validators"

// Changes the signed-in customer's password after checking the current one
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreUpdateCustomerPasswordType>,
  res: MedusaResponse
) => {
  await updateCustomerPasswordWorkflow(req.scope).run({
    input: {
      auth_identity_id: req.auth_context.auth_identity_id,
      current_password: req.validatedBody.current_password,
      new_password: req.validatedBody.new_password,
    },
  })

  res.json({ success: true })
}
