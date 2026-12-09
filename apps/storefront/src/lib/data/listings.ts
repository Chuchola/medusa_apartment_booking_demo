"use server"

import { sdk } from "@lib/config"
import { revalidateTag } from "next/cache"

import { getAuthHeaders, getCacheTag } from "./cookies"

// A host's listing as /store/listings returns it (apps/backend/src/workflows/listings/utils.ts)
export type Listing = {
  id: string
  // The product's status: a closed listing is a draft again
  status: "draft" | "proposed" | "published" | "rejected"
  title: string
  description: string
  handle: string | null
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
  price: number | null
  cleaning_fee: number | null
  booking_mode: "request" | "instant"
  check_in_time: string
  check_out_time: string
  min_nights: number
  cancellation_policy: "flexible" | "moderate" | "strict"
  house_rules: string | null
  // Availability: weekdays hosted every week (0 = Sunday), how far ahead
  // guests can book and the notice needed; exceptions override the weekdays
  hosted_weekdays: number[]
  booking_window_months: number
  advance_notice_days: number
  availability_exceptions: AvailabilityException[]
  photos: { id: string; url: string }[]
  submitted_at: string | null
  reviewed_at: string | null
  review_note: string | null
  created_at: string
  updated_at: string
  // Wizard steps still to fill before submitting
  missing: string[]
}

// A date range that opens or closes nights against the weekly ones. Dates are
// calendar days ("2026-12-24"); end_date is the last night, inclusive.
export type AvailabilityException = {
  id?: string
  start_date: string
  end_date: string
  type: "available" | "unavailable"
  note: string | null
}

export type ListingResult =
  | { listing: Listing; error?: never }
  | { listing?: never; error: string }

const errorText = (error: unknown) =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Try again."

const send = async (
  path: string,
  body: Record<string, unknown>
): Promise<ListingResult> => {
  try {
    const { listing } = await sdk.client.fetch<{ listing: Listing }>(path, {
      method: "POST",
      body,
      headers: await getAuthHeaders(),
    })
    return { listing }
  } catch (error) {
    return { error: errorText(error) }
  }
}

// One of the signed-in host's listings; null if it isn't theirs
export async function retrieveListing(id: string): Promise<Listing | null> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return null

  return sdk.client
    .fetch<{ listing: Listing }>(`/store/listings/${id}`, {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .then(({ listing }) => listing)
    .catch(() => null)
}

// Whether the signed-in user posted this listing: a host can't book their own stay
export async function isOwnListing(id: string): Promise<boolean> {
  return (await retrieveListing(id)) !== null
}

// The signed-in host's listings, newest first
export async function listListings(): Promise<Listing[]> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return []

  return sdk.client
    .fetch<{ listings: Listing[] }>("/store/listings", {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .then(({ listings }) => listings)
}

// Hides a published listing from search and booking; confirmed stays still
// happen. It becomes a draft: to open it again the host submits it for review.
export async function closeListing(id: string): Promise<ListingResult> {
  return send(`/store/listings/${id}/close`, {})
}

// Deletes a draft with its photos
export async function deleteListing(
  id: string
): Promise<{ error?: string }> {
  try {
    await sdk.client.fetch(`/store/listings/${id}`, {
      method: "DELETE",
      headers: await getAuthHeaders(),
    })
    return {}
  } catch (error) {
    return { error: errorText(error) }
  }
}

// Wizard step 1: starts the draft. The first draft makes the user a host
// (metadata.has_listing), so the cached customer is refreshed for the menu.
export async function createListing(
  details: Record<string, unknown>
): Promise<ListingResult> {
  const result = await send("/store/listings", details)
  if (result.listing) {
    revalidateTag(await getCacheTag("customers"), { expire: 0 })
  }
  return result
}

// Any later step; only the fields sent change
export async function updateListing(
  id: string,
  data: Record<string, unknown>
): Promise<ListingResult> {
  return send(`/store/listings/${id}`, data)
}

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]

// One photo (scaled in the browser) to the end of the listing's photos
export async function addListingPhoto(
  id: string,
  formData: FormData
): Promise<ListingResult> {
  const photo = formData.get("photo")

  if (!(photo instanceof Blob) || !PHOTO_TYPES.includes(photo.type)) {
    return { error: "Choose a JPEG, PNG or WebP photo." }
  }
  if (photo.size > 5 * 1024 * 1024) {
    return { error: "The photo is larger than 5 MB." }
  }

  return send(`/store/listings/${id}/photos`, {
    mime_type: photo.type,
    content: Buffer.from(await photo.arrayBuffer()).toString("base64"),
  })
}

// Sends the listing to moderation. The host's customer record gets
// has_listing, so the cached customer is refreshed (payouts in settings).
export async function submitListing(id: string): Promise<ListingResult> {
  const result = await send(`/store/listings/${id}/submit`, {})
  if (result.listing) {
    revalidateTag(await getCacheTag("customers"), { expire: 0 })
  }
  return result
}
