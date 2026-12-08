import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { updateCustomerAvatarWorkflow } from "../../../../../workflows/update-customer-avatar"
import type { StoreUpdateCustomerAvatarType } from "./validators"

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

// Sets the signed-in customer's profile photo
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreUpdateCustomerAvatarType>,
  res: MedusaResponse
) => {
  const { mime_type, content } = req.validatedBody
  const customerId = req.auth_context.actor_id

  const { result } = await updateCustomerAvatarWorkflow(
    req.scope
  ).run({
    input: {
      customer_id: customerId,
      file: {
        filename: `avatar-${customerId}.${EXTENSIONS[mime_type]}`,
        mime_type,
        content,
      },
    },
  })

  res.json({ avatar_url: result.avatar_url })
}

// Removes the profile photo
export const DELETE = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  await updateCustomerAvatarWorkflow(req.scope).run({
    input: { customer_id: req.auth_context.actor_id, file: null },
  })

  res.json({ avatar_url: null })
}
