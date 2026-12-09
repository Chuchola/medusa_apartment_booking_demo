// @dtc: a host's listing (apps/backend/src/modules/listing), read for
// moderation from GET /admin/listings
import { FetchError } from "@medusajs/js-sdk"
import { QueryKey, useQuery, UseQueryOptions } from "@tanstack/react-query"

import { sdk } from "../../lib/client"
import { productsQueryKeys } from "./products"

// As apps/backend/src/workflows/listings/utils.ts serializes it, with the host
export type AdminListing = {
  id: string
  status: "draft" | "proposed" | "published" | "rejected"
  product_id: string | null
  property_type: string
  guests: number
  bedrooms: number
  beds: number
  baths: number
  address_1: string | null
  address_2: string | null
  city: string | null
  province: string | null
  postal_code: string | null
  amenities: string[]
  // Per night, whole units of currency_code (the product variant's price)
  price: number | null
  currency_code: string
  cleaning_fee: number | null
  booking_mode: "request" | "instant"
  check_in_time: string
  check_out_time: string
  min_nights: number
  cancellation_policy: "flexible" | "moderate" | "strict"
  house_rules: string | null
  // 0 = Sunday … 6 = Saturday
  hosted_weekdays: number[]
  booking_window_months: number
  advance_notice_days: number
  availability_exceptions: {
    id: string
    // Calendar days; end_date is the last night, inclusive
    start_date: string
    end_date: string
    type: "available" | "unavailable"
    note: string | null
  }[]
  submitted_at: string | null
  reviewed_at: string | null
  review_note: string | null
  // Wizard steps still to fill before the listing can be submitted
  missing: string[]
  host?: {
    id: string
    first_name: string | null
    last_name: string | null
    email: string
  }
}

type AdminListingListResponse = {
  listings: AdminListing[]
  count: number
}

// The listing of a product, or null if the product is not a listing. Its key
// sits under the products key, so saving the product form (its status, which
// is the listing's) refreshes it too.
export const useProductListing = (
  productId: string,
  options?: Omit<
    UseQueryOptions<
      AdminListing | null,
      FetchError,
      AdminListing | null,
      QueryKey
    >,
    "queryFn" | "queryKey"
  >
) => {
  const { data, ...rest } = useQuery({
    queryKey: [...productsQueryKeys.detail(productId), "listing"],
    queryFn: async () => {
      const { listings } = await sdk.client.fetch<AdminListingListResponse>(
        "/admin/listings",
        { query: { product_id: productId, limit: 1 } }
      )
      return listings[0] ?? null
    },
    ...options,
  })

  return { listing: data, ...rest }
}
