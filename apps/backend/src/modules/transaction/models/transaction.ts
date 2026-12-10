import { model } from "@medusajs/framework/utils"

import Booking from "./booking"
import Message from "./message"
import ScheduledTransition from "./scheduled-transition"
import Transition from "./transition"

// One deal between a guest and a host about one listing. It may start without
// a booking (the guest writes to the host first); the booking, messages,
// transition history and the Medusa order hang off it.
const Transaction = model
  .define("transaction", {
    id: model.id({ prefix: "trx" }).primaryKey(),
    // The guest and the host: customer ids, read-only links to customer
    customer_id: model.text(),
    provider_id: model.text(),
    // Read-only link to listing
    listing_id: model.text(),
    // One of TRANSACTION_STATES; changed only by the transition workflows
    state: model.text(),
    // Optimistic locking: every transition bumps it by one
    version: model.number().default(0),
    booking: model.hasOne(() => Booking, { mappedBy: "transaction" }).nullable(),
    messages: model.hasMany(() => Message, { mappedBy: "transaction" }),
    transitions: model.hasMany(() => Transition, { mappedBy: "transaction" }),
    scheduled_transitions: model.hasMany(() => ScheduledTransition, {
      mappedBy: "transaction",
    }),
  })
  .cascades({
    delete: ["booking", "messages", "transitions", "scheduled_transitions"],
  })
  .indexes([
    // A guest has one open inquiry per listing: writing again adds to it
    {
      name: "IDX_transaction_open_inquiry_unique",
      on: ["customer_id", "listing_id"],
      unique: true,
      where: "state = 'inquiry' AND deleted_at IS NULL",
    },
    { on: ["customer_id", "state"] },
    { on: ["provider_id", "state"] },
    { on: ["listing_id"] },
  ])

export default Transaction
