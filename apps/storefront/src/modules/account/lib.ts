import { HttpTypes } from "@medusajs/types"

// "May 2023" from the customer record
export const memberSince = (customer: HttpTypes.StoreCustomer) =>
  new Date(customer.created_at ?? Date.now()).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

export const tripCount = (customer: HttpTypes.StoreCustomer) =>
  (customer as HttpTypes.StoreCustomer & { orders?: unknown[] }).orders
    ?.length ?? 0

// Any user can post a listing; once they have one, payouts show in settings.
// Listings are not built yet: the listing wizard is expected to set metadata.has_listing.
export const hasListing = (customer: HttpTypes.StoreCustomer) =>
  customer.metadata?.has_listing === true
