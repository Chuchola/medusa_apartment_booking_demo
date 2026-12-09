import {
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  deleteFilesWorkflow,
  updateProductsWorkflow,
  updateProductVariantsWorkflow,
} from "@medusajs/medusa/core-flows"

import {
  EDITABLE_STATUSES,
  LISTING_CURRENCY,
  type ListingPhoto,
} from "../../modules/listing/constants"
import {
  replaceAvailabilityExceptionsStep,
  updateListingStep,
  type AvailabilityExceptionData,
} from "./steps/listing-records"
import { geocodeListingStep } from "./steps/geocode-listing"
import type { ListingArea } from "../../modules/listing/geocode"

const AREA_FIELDS = ["city", "province", "postal_code"] as const
import { loadListingStep } from "./steps/load-listing"
import { productImages, withoutUndefined } from "./utils"

export type UpdateListingData = {
  // Product fields
  title?: string
  description?: string
  price?: number
  // Photo ids in the new order; ids left out are deleted
  photo_ids?: string[]
  // The whole new set of availability exceptions
  availability_exceptions?: AvailabilityExceptionData[]
  hosted_weekdays?: number[]
  // Listing fields
  [key: string]: unknown
}

export type UpdateListingInput = {
  listing_id: string
  customer_id: string
  data: UpdateListingData
}

// Saves a wizard step of a draft, rejected or published listing
// (a published one changes in the store right away). Title and description
// go to the product, the price to its variant, photos to both, the rest to
// the listing record, availability exceptions to their own records.
export const updateListingWorkflow = createWorkflow(
  "update-listing",
  (input: UpdateListingInput) => {
    const listing = loadListingStep({
      listing_id: input.listing_id,
      customer_id: input.customer_id,
      statuses: EDITABLE_STATUSES,
      photo_ids: input.data.photo_ids,
    })

    const plan = transform({ input, listing }, ({ input, listing }) => {
      const {
        title,
        description,
        price,
        photo_ids,
        availability_exceptions,
        hosted_weekdays,
        ...fields
      } = input.data
      const current = (listing.photos ?? []) as ListingPhoto[]

      let photos: ListingPhoto[] | undefined
      let removedFileIds: string[] = []
      if (photo_ids) {
        // loadListingStep checked that every id is one of these
        const byId = new Map(current.map((photo) => [photo.id, photo]))
        photos = [...new Set(photo_ids)].map((id) => byId.get(id)!)
        removedFileIds = current
          .filter((photo) => !photo_ids.includes(photo.id) && !photo.seeded)
          .map((photo) => photo.id)
      }

      const product = withoutUndefined({
        title,
        description,
        ...(photos ? productImages(photos) : {}),
      })

      return {
        listing: withoutUndefined({
          ...fields,
          photos,
          hosted_weekdays: hosted_weekdays
            ? [...new Set(hosted_weekdays)].sort()
            : undefined,
        }),
        exceptions: availability_exceptions ?? null,
        productId: listing.product!.id,
        product: Object.keys(product).length ? product : null,
        variantId: listing.product!.variants?.[0]?.id,
        price: price ?? null,
        removedFileIds,
        // The area after the update, when the location step changed it
        area: AREA_FIELDS.some((key) => key in fields)
          ? (Object.fromEntries(
              AREA_FIELDS.map((key) => [
                key,
                (key in fields ? fields[key] : listing[key]) ?? null,
              ])
            ) as ListingArea)
          : null,
      }
    })

    // The map pin follows the location
    const coordinates = geocodeListingStep(
      transform({ input, plan }, ({ input, plan }) => ({
        listing_id: input.listing_id,
        area: plan.area,
      }))
    )

    updateListingStep(
      transform({ input, plan, coordinates }, ({ input, plan, coordinates }) => ({
        id: input.listing_id,
        data: { ...plan.listing, ...coordinates },
      }))
    )

    when({ plan }, ({ plan }) => plan.exceptions !== null).then(() => {
      replaceAvailabilityExceptionsStep(
        transform({ input, plan }, ({ input, plan }) => ({
          listing_id: input.listing_id,
          exceptions: plan.exceptions!,
        }))
      )
    })

    when({ plan }, ({ plan }) => !!plan.product).then(() => {
      updateProductsWorkflow.runAsStep({
        input: transform({ plan }, ({ plan }) => ({
          selector: { id: plan.productId },
          update: plan.product!,
        })),
      })
    })

    when({ plan }, ({ plan }) => plan.price !== null).then(() => {
      updateProductVariantsWorkflow.runAsStep({
        input: transform({ plan }, ({ plan }) => ({
          product_variants: [
            {
              id: plan.variantId!,
              prices: [{ amount: plan.price!, currency_code: LISTING_CURRENCY }],
            },
          ],
        })),
      })
    })

    // Files go last, once nothing points at them
    when({ plan }, ({ plan }) => plan.removedFileIds.length > 0).then(() => {
      deleteFilesWorkflow.runAsStep({
        input: transform({ plan }, ({ plan }) => ({ ids: plan.removedFileIds })),
      })
    })

    return new WorkflowResponse({ id: input.listing_id })
  }
)
