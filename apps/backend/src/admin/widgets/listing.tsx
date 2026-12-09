import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"

// A host's listing on its product's page: what the host entered that the
// product has no field for. Moderation is the
// product's status on the edit form, which asks for a reason when rejecting.
// Products that are not listings show nothing.

type AdminListing = {
  id: string
  status: "draft" | "proposed" | "published" | "rejected"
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
  cleaning_fee: number | null
  booking_mode: string
  check_in_time: string
  check_out_time: string
  min_nights: number
  cancellation_policy: string
  house_rules: string | null
  submitted_at: string | null
  reviewed_at: string | null
  review_note: string | null
  missing?: string[]
  host?: {
    first_name: string | null
    last_name: string | null
    email: string
  }
}

const BACKEND_URL = (
  typeof __BACKEND_URL__ !== "undefined" && __BACKEND_URL__ ? __BACKEND_URL__ : ""
).replace(/\/$/, "")

const call = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`${BACKEND_URL}${path}`, {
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

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null

const hostName = (l: AdminListing) => {
  const name = [l.host?.first_name, l.host?.last_name].filter(Boolean).join(" ")
  if (!l.host) {
    return null
  }
  return name ? `${name} (${l.host.email})` : l.host.email
}

const address = (l: AdminListing) =>
  [
    [l.address_1, l.address_2].filter(Boolean).join(", "),
    [l.city, [l.province, l.postal_code].filter(Boolean).join(" ")]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join("\n")

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="text-ui-fg-subtle grid grid-cols-2 items-start gap-x-4 px-6 py-4">
    <Text size="small" weight="plus" leading="compact">
      {label}
    </Text>
    <Text
      size="small"
      leading="compact"
      className="whitespace-pre-line break-words"
    >
      {value || "-"}
    </Text>
  </div>
)

const ListingWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  // Under the dashboard's "products" key, so saving the product form (its
  // status) refreshes the listing too
  const queryKey = ["products", "listing", product.id]

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: () =>
      call<{ listings: AdminListing[] }>(
        `/admin/listings?product_id=${encodeURIComponent(product.id)}&limit=1`
      ),
  })

  const listing = data?.listings[0]

  if (isLoading) {
    return null
  }
  if (error) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-error">
          Could not load the listing: {(error as Error).message}
        </Text>
      </Container>
    )
  }
  if (!listing) {
    return null
  }

  const missing = listing.missing ?? []

  return (
    <Container className="divide-y p-0">
      {/* The status is the product's, shown at the top of the page */}
      <div className="px-6 py-4">
        <Heading level="h2">Listing</Heading>
      </div>


      <Row label="Host" value={hostName(listing)} />
      <Row label="Submitted" value={formatDate(listing.submitted_at)} />
      {listing.reviewed_at && (
        <Row label="Reviewed" value={formatDate(listing.reviewed_at)} />
      )}
      {listing.review_note && (
        <Row label="Review note" value={listing.review_note} />
      )}
      {missing.length > 0 && <Row label="Incomplete" value={missing.join(", ")} />}
      <Row label="Property type" value={listing.property_type} />
      <Row
        label="Capacity"
        value={`${listing.guests} guests · ${listing.bedrooms} bedrooms · ${listing.beds} beds · ${listing.baths} baths`}
      />
      <Row label="Address" value={address(listing)} />
      <Row label="Amenities" value={listing.amenities.join(", ")} />
      <Row
        label="Cleaning fee"
        value={listing.cleaning_fee ? `$${listing.cleaning_fee}` : null}
      />
      <Row
        label="Booking"
        value={`${listing.booking_mode === "instant" ? "Instant book" : "Request to book"} · check-in after ${listing.check_in_time} · checkout by ${listing.check_out_time} · min ${listing.min_nights} nights`}
      />
      <Row label="Cancellation" value={listing.cancellation_policy} />
      <Row label="House rules" value={listing.house_rules} />
    </Container>
  )
}

// In the side column. The dashboard puts widgets after the core sections
// whatever the zone's before/after suffix; an admin can move it with
// "Customize layout".
export const config = defineWidgetConfig({
  zone: "product.details.side.after",
})

export default ListingWidget
