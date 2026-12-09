import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import {
  geocodeArea,
  offsetFor,
  type Coordinates,
  type ListingArea,
} from "../../../modules/listing/geocode"

export type GeocodeListingStepInput = {
  listing_id: string
  // The listing's area after the update; null when the location didn't change
  area: ListingArea | null
}

// The map pin for a changed location: coordinates to save, or nulls when the
// area can't be found (an old pin would point at the old place). Nothing to
// undo: the result is only saved by the update step that follows.
export const geocodeListingStep = createStep(
  "geocode-listing",
  async (input: GeocodeListingStepInput) => {
    if (!input.area) {
      return new StepResponse<Partial<Record<keyof Coordinates, number | null>>>({})
    }
    const found = await geocodeArea(input.area)
    return new StepResponse(
      found
        ? offsetFor(input.listing_id, found)
        : { latitude: null, longitude: null }
    )
  }
)
