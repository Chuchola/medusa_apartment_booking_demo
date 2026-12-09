"use server"

import { sdk } from "@lib/config"

// A published stay as /store/stays returns it (apps/backend/src/api/utils/stays.ts):
// only what a guest sees before booking, so city and state but no address
export type Stay = {
  id: string
  handle: string
  title: string
  property_type: string
  city: string | null
  province: string | null
  // Approximate map pin (the area, never the address); null if not located
  latitude: number | null
  longitude: number | null
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: string[]
  price: number
  currency_code: string
  booking_mode: "request" | "instant"
  min_nights: number
  thumbnail: string | null
  created_at: string
}

export type StaySearchParams = {
  q?: string
  type?: string
  amenities?: string[]
  instant?: boolean
  max_price?: number
  guests?: number
  check_in?: string
  check_out?: string
  sort?: string
  limit: number
  offset: number
}

export type StaySearchResult = { stays: Stay[]; count: number }

// Published stays matching the search, one page of them
export async function searchStays(
  params: StaySearchParams
): Promise<StaySearchResult> {
  const query: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== false) {
      query[key] = value
    }
  }

  return sdk.client.fetch<StaySearchResult>("/store/stays", {
    method: "GET",
    query,
    next: { revalidate: 30 },
  })
}
