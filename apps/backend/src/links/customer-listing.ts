import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"

import ListingModule from "../modules/listing"

// The host: any customer can post several listings
export default defineLink(CustomerModule.linkable.customer, {
  linkable: ListingModule.linkable.listing,
  isList: true,
})
