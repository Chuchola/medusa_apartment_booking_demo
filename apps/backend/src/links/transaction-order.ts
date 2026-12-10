import { defineLink } from "@medusajs/framework/utils"
import OrderModule from "@medusajs/medusa/order"

import TransactionModule from "../modules/transaction"

// The Medusa order of a paid transaction: created by request or book, absent
// while the transaction is an inquiry
export default defineLink(
  TransactionModule.linkable.transaction,
  OrderModule.linkable.order
)
