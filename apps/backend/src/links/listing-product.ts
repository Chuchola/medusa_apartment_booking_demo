import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"

import ListingModule from "../modules/listing"

// Each listing has one product: title, description, photos, nightly price
export default defineLink(
  ListingModule.linkable.listing,
  ProductModule.linkable.product
)
