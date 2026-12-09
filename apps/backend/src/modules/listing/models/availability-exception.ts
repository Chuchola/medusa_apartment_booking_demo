import { model } from "@medusajs/framework/utils"

import { EXCEPTION_TYPES } from "../constants"
import Listing from "./listing"

// A date range that overrides the listing's weekly nights: "unavailable"
// closes nights the host usually hosts, "available" opens nights they don't.
// Dates are calendar days ("2026-12-24"), not instants, so they mean the same
// night in every time zone; each one is a night, and end_date is the last
// night (inclusive), not the checkout day. A listing's exceptions never
// overlap.
const AvailabilityException = model
  .define("availability_exception", {
    id: model.id({ prefix: "avex" }).primaryKey(),
    start_date: model.text(),
    end_date: model.text(),
    type: model.enum([...EXCEPTION_TYPES]),
    // Only the host sees it
    note: model.text().nullable(),
    listing: model.belongsTo(() => Listing, {
      mappedBy: "availability_exceptions",
    }),
  })
  .indexes([{ on: ["listing_id", "start_date"] }])

export default AvailabilityException
