import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  updateProductsWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows"

import {
  EDITABLE_STATUSES,
  type ListingPhoto,
} from "../../modules/listing/constants"
import { updateListingStep } from "./steps/listing-records"
import { loadListingStep } from "./steps/load-listing"
import { productImages } from "./utils"

export type AddListingPhotoInput = {
  listing_id: string
  customer_id: string
  file: { filename: string; mime_type: string; content: string }
}

// Stores a photo with the File Module (the local provider in development) and
// appends it to the listing and its product's images
export const addListingPhotoWorkflow = createWorkflow(
  "add-listing-photo",
  (input: AddListingPhotoInput) => {
    const listing = loadListingStep({
      listing_id: input.listing_id,
      customer_id: input.customer_id,
      statuses: EDITABLE_STATUSES,
      adding_photo: true,
    })

    const current = transform({ listing }, ({ listing }) => ({
      photos: (listing.photos ?? []) as ListingPhoto[],
      productId: listing.product!.id,
    }))

    const uploaded = uploadFilesWorkflow.runAsStep({
      input: transform({ input }, ({ input }) => ({
        files: [
          {
            filename: input.file.filename,
            mimeType: input.file.mime_type,
            content: input.file.content,
            access: "public" as const,
          },
        ],
      })),
    })

    const photos = transform({ current, uploaded }, ({ current, uploaded }) => [
      ...current.photos,
      { id: uploaded[0].id, url: uploaded[0].url },
    ])

    updateListingStep(
      transform({ input, photos }, ({ input, photos }) => ({
        id: input.listing_id,
        data: { photos },
      }))
    )

    updateProductsWorkflow.runAsStep({
      input: transform({ current, photos }, ({ current, photos }) => ({
        selector: { id: current.productId },
        update: productImages(photos),
      })),
    })

    const photo = transform({ uploaded }, ({ uploaded }) => ({
      id: uploaded[0].id,
      url: uploaded[0].url,
    }))

    return new WorkflowResponse({ id: input.listing_id, photo })
  }
)
