import {
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  deleteFilesWorkflow,
  deleteProductsWorkflow,
  removeRemoteLinkStep,
} from "@medusajs/medusa/core-flows"

import { LISTING_MODULE } from "../../modules/listing"
import type { ListingPhoto } from "../../modules/listing/constants"
import { deleteListingStep } from "./steps/listing-records"
import { loadListingStep } from "./steps/load-listing"

export type DeleteListingInput = {
  listing_id: string
  customer_id: string
}

// The host deletes a listing in any status: its links, the record, the
// product (it leaves search and the store) and the uploaded photos.
export const deleteListingWorkflow = createWorkflow(
  "delete-listing",
  (input: DeleteListingInput) => {
    const listing = loadListingStep({
      listing_id: input.listing_id,
      customer_id: input.customer_id,
    })

    removeRemoteLinkStep({
      [LISTING_MODULE]: { listing_id: input.listing_id },
    })

    deleteListingStep(input.listing_id)

    when({ listing }, ({ listing }) => !!listing.product?.id).then(() => {
      deleteProductsWorkflow.runAsStep({
        input: transform({ listing }, ({ listing }) => ({
          ids: [listing.product!.id],
        })),
      })
    })

    const fileIds = transform({ listing }, ({ listing }) =>
      ((listing.photos ?? []) as ListingPhoto[])
        .filter((photo) => !photo.seeded)
        .map((photo) => photo.id)
    )
    // Files go last, once nothing points at them
    when({ fileIds }, ({ fileIds }) => fileIds.length > 0).then(() => {
      deleteFilesWorkflow.runAsStep({
        input: transform({ fileIds }, ({ fileIds }) => ({ ids: fileIds })),
      })
    })

    return new WorkflowResponse({ id: input.listing_id })
  }
)
