import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"

import TransactionModule from "../modules/transaction"

// The host: read-only, through the transaction's provider_id column. Queried
// as "provider" so it does not clash with the guest's "customer".
export default defineLink(
  {
    linkable: TransactionModule.linkable.transaction,
    field: "provider_id",
  },
  {
    linkable: CustomerModule.linkable.customer,
    alias: "provider",
  },
  { readOnly: true }
)
