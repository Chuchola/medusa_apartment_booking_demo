import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { addListingPhotoWorkflow } from "../../../../../workflows/listings/add-listing-photo"
import { getListing } from "../../../../utils/listings"
import type { StoreAddListingPhotoType } from "../../validators"

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

// Adds one photo (base64) to the end of the listing's photos
export const POST = async (
  req: AuthenticatedMedusaRequest<StoreAddListingPhotoType>,
  res: MedusaResponse
) => {
  const customerId = req.auth_context.actor_id
  const { mime_type, content } = req.validatedBody

  const { result } = await addListingPhotoWorkflow(req.scope).run({
    input: {
      listing_id: req.params.id,
      customer_id: customerId,
      file: {
        filename: `listing-${req.params.id}-${Date.now()}.${EXTENSIONS[mime_type]}`,
        mime_type,
        content,
      },
    },
  })

  const listing = await getListing(req.scope, req.params.id, { customerId })
  res.status(201).json({ photo: result.photo, listing })
}
