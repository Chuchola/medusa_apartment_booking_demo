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

// Any user can post a listing. From their first draft on (metadata.has_listing, set by the
// backend create-listing workflow) they are also a host: the menu adds "Your listings"
// and settings show payouts.
export const hasListing = (customer: HttpTypes.StoreCustomer) =>
  customer.metadata?.has_listing === true
