import { model } from "@medusajs/framework/utils"

import { MESSAGE_TYPES, ROLES } from "../constants"
import Transaction from "./transaction"

// A message in a transaction's thread. Sending one is not a transition: it
// can be written in any state, final ones included. created_at is when it was
// sent.
const Message = model
  .define("message", {
    id: model.id({ prefix: "msg" }).primaryKey(),
    sender_role: model.enum([...ROLES]),
    recipient_role: model.enum([...ROLES]),
    type: model.enum([...MESSAGE_TYPES]).default("text"),
    body: model.text(),
    // When the recipient read it; null: unread
    read_at: model.dateTime().nullable(),
    transaction: model.belongsTo(() => Transaction, { mappedBy: "messages" }),
  })
  .indexes([{ on: ["transaction_id", "created_at"] }])

export default Message
