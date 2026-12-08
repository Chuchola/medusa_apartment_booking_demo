// Calls to the listing moderation routes (src/api/admin/listings). The admin is
// served by the backend, so the session cookie authenticates them.

export type AdminListing = {
  id: string
  status: "draft" | "pending" | "published" | "rejected" | "closed"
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
  booking_mode: string
  check_in_time: string
  check_out_time: string
  min_nights: number
  cancellation_policy: string
  house_rules: string | null
  photos: { id: string; url: string }[]
  submitted_at: string | null
  reviewed_at: string | null
  review_note: string | null
  created_at: string
  missing: string[]
  host?: {
    id: string
    first_name: string | null
    last_name: string | null
    email: string
  }
}

const call = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(path, {
    credentials: "include",
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body?.message ?? `Request failed (${res.status})`)
  }
  return body as T
}

export const fetchListings = (status: string, offset: number, limit: number) => {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  })
  if (status !== "all") {
    params.set("status", status)
  }
  return call<{ listings: AdminListing[]; count: number }>(
    `/admin/listings?${params}`
  )
}

export const fetchListing = (id: string) =>
  call<{ listing: AdminListing }>(`/admin/listings/${id}`)

export const reviewListing = (
  id: string,
  body: { decision: "approve" | "reject"; note?: string | null }
) =>
  call<{ listing: AdminListing }>(`/admin/listings/${id}/review`, {
    method: "POST",
    body: JSON.stringify(body),
  })

export const STATUS_BADGE: Record<
  AdminListing["status"],
  { label: string; color: "grey" | "orange" | "green" | "red" }
> = {
  draft: { label: "Draft", color: "grey" },
  pending: { label: "Pending review", color: "orange" },
  published: { label: "Published", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  closed: { label: "Closed by host", color: "grey" },
}

export const hostName = (listing: AdminListing) =>
  [listing.host?.first_name, listing.host?.last_name]
    .filter(Boolean)
    .join(" ") || listing.host?.email || "Unknown host"

export const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—"
