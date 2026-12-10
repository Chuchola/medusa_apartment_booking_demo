import { model } from "@medusajs/framework/utils"

import { ROLES } from "../constants"
import Transaction from "./transaction"

// The transaction's state history. Rows are only added, never changed or
// deleted. created_at is when the transition happened.
const Transition = model
  .define("transition", {
    id: model.id({ prefix: "trn" }).primaryKey(),
    // The state before; null for the first transition
    from: model.text().nullable(),
    to: model.text(),
    // One of TRANSITIONS: request, accept, cancel...
    transition: model.text(),
    actor: model.enum([...ROLES]),
    // Details: who cancelled and why, refund amounts...
    metadata: model.json().nullable(),
    transaction: model.belongsTo(() => Transaction, {
      mappedBy: "transitions",
    }),
  })
  .indexes([{ on: ["transaction_id", "created_at"] }])

export default Transition
