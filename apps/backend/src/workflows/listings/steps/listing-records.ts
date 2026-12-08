import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { LISTING_MODULE } from "../../../modules/listing"
import type ListingModuleService from "../../../modules/listing/service"

type ListingData = Record<string, unknown>

// Creates the listing record; compensation deletes it
export const createListingStep = createStep(
  "create-listing",
  async (data: ListingData, { container }) => {
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    const listing = await service.createListings(data)
    return new StepResponse(listing, listing.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.deleteListings(id)
  }
)

// Updates the listing record; compensation restores the changed fields
export const updateListingStep = createStep(
  "update-listing",
  async (input: { id: string; data: ListingData }, { container }) => {
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    const previous = (await service.retrieveListing(input.id)) as Record<
      string,
      unknown
    >
    const listing = await service.updateListings({
      id: input.id,
      ...input.data,
    })

    const restore = Object.fromEntries(
      Object.keys(input.data).map((key) => [key, previous[key]])
    )
    return new StepResponse(listing, { id: input.id, data: restore })
  },
  async (undo, { container }) => {
    if (!undo) {
      return
    }
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.updateListings({ id: undo.id, ...undo.data })
  }
)

// Soft-deletes the listing record; compensation restores it
export const deleteListingStep = createStep(
  "delete-listing",
  async (id: string, { container }) => {
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.softDeleteListings(id)
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    const service: ListingModuleService = container.resolve(LISTING_MODULE)
    await service.restoreListings(id)
  }
)
