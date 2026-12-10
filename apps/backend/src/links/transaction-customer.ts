import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"

import TransactionModule from "../modules/transaction"

// The guest: read-only, through the transaction's customer_id column
export default defineLink(
  {
    linkable: TransactionModule.linkable.transaction,
    field: "customer_id",
  },
  CustomerModule.linkable.customer,
  { readOnly: true }
)
