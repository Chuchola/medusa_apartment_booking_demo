import { defineLink } from "@medusajs/framework/utils"

import ListingModule from "../modules/listing"
import TransactionModule from "../modules/transaction"

// The listing the deal is about: read-only, through the transaction's
// listing_id column, which the rules (one open inquiry per guest and listing)
// query directly
export default defineLink(
  {
    linkable: TransactionModule.linkable.transaction,
    field: "listing_id",
  },
  ListingModule.linkable.listing,
  { readOnly: true }
)
