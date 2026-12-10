import { model } from "@medusajs/framework/utils"

import { BOOKING_STATUSES } from "../constants"
import Transaction from "./transaction"

// The booked dates of a transaction (at most one). A booking never changes:
// to move the dates the guest cancels it and starts a new transaction.
//
// check_in and check_out are "date" columns in Postgres (the migration sets
// the type, DML has no date-only property), so the booking_no_overlap
// exclusion constraint can build daterange(check_in, check_out, '[)') on
// them. check_out is the day the guest leaves, not the last night. Write them
// as "YYYY-MM-DD" strings, not Date objects, so no time zone shifts the day.
const Booking = model
  .define("booking", {
    id: model.id({ prefix: "bkg" }).primaryKey(),
    // Copied from the transaction: the exclusion constraint is built on it
    listing_id: model.text(),
    check_in: model.dateTime(),
    check_out: model.dateTime(),
    guests: model.number(),
    status: model.enum([...BOOKING_STATUSES]).default("pending"),
    transaction: model.belongsTo(() => Transaction, { mappedBy: "booking" }),
  })
  .indexes([{ on: ["listing_id", "check_in"] }])
  .checks([
    {
      name: "booking_dates_order",
      expression: (columns) => `${columns.check_out} > ${columns.check_in}`,
    },
    {
      name: "booking_guests_positive",
      expression: (columns) => `${columns.guests} > 0`,
    },
  ])

export default Booking
