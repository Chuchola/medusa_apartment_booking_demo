import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

type ProductUpdateBody = {
  status?: string
  additional_data?: { review_note?: string | null }
}

// POST /admin/products/:id: rejecting a host's listing on the product form
// needs a reason, which the host sees as the review note
// (src/workflows/hooks/listing-review-note.ts saves it). Saving a product
// that is already rejected doesn't ask again.
export const requireReviewNote = async (
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) => {
  const body = (req.body ?? {}) as ProductUpdateBody
  if (body.status !== "rejected" || body.additional_data?.review_note?.trim()) {
    return next()
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product",
    fields: ["status", "listing.id"],
    filters: { id: req.params.id },
  })
  const product = data[0] as
    | { status: string; listing?: { id: string } | null }
    | undefined

  if (product?.listing && product.status !== "rejected") {
    return next(
      new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Tell the host what to fix when rejecting their listing."
      )
    )
  }
  next()
}
