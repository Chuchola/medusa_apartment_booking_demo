import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import {
  MAX_PHOTOS,
  type ListingPhoto,
  type ListingStatus,
} from "../../../modules/listing/constants"
import { LISTING_FIELDS, listingStatus, type ListingRecord } from "../utils"

export type LoadListingStepInput = {
  listing_id: string
  // The host; another customer's listing reads as not found
  customer_id?: string
  // Statuses the action is allowed from
  statuses?: ListingStatus[]
  // A new photo is about to be added: there must be room for it
  adding_photo?: boolean
  // A new photo order: every id must be one of the listing's photos
  photo_ids?: string[]
}

// Loads a listing with its product and host, checking who owns it and that
// its status allows the action
export const loadListingStep = createStep(
  "load-listing",
  async (input: LoadListingStepInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)

    const { data } = await query.graph({
      entity: "listing",
      fields: LISTING_FIELDS,
      filters: { id: input.listing_id },
    })
    const listing = data[0] as unknown as ListingRecord | undefined

    if (
      !listing ||
      (input.customer_id && listing.customer?.id !== input.customer_id)
    ) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Listing with id: ${input.listing_id} was not found`
      )
    }

    const status = listingStatus(listing)
    if (input.statuses && !input.statuses.includes(status)) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `A ${status} listing can't be changed this way`
      )
    }

    const photos = (listing.photos ?? []) as ListingPhoto[]
    if (input.adding_photo && photos.length >= MAX_PHOTOS) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `A listing can have up to ${MAX_PHOTOS} photos`
      )
    }
    if (input.photo_ids?.length === 0 && status === "published") {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "A live listing needs at least one photo"
      )
    }
    const known = new Set(photos.map((photo) => photo.id))
    if (input.photo_ids?.some((id) => !known.has(id))) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "photo_ids has a photo this listing doesn't have"
      )
    }

    return new StepResponse(listing)
  }
)
