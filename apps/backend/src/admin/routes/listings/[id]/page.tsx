import {
  Button,
  Container,
  Heading,
  Label,
  StatusBadge,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { Link, useParams } from "react-router-dom"

import {
  fetchListing,
  formatDate,
  hostName,
  reviewListing,
  STATUS_BADGE,
  type AdminListing,
} from "../../../lib/listings"

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-[160px_1fr] gap-4 px-6 py-3">
    <Text size="small" weight="plus" className="text-ui-fg-subtle">
      {label}
    </Text>
    <Text size="small" className="whitespace-pre-line break-words">
      {value || "—"}
    </Text>
  </div>
)

const address = (l: AdminListing) =>
  [
    [l.address_1, l.address_2].filter(Boolean).join(", "),
    [l.city, [l.province, l.postal_code].filter(Boolean).join(" ")]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join("\n")

// One listing for review: everything the host entered, with approve / reject
const ListingDetailPage = () => {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [note, setNote] = useState("")

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-listing", id],
    queryFn: () => fetchListing(id!),
    enabled: !!id,
  })

  const review = useMutation({
    mutationFn: (decision: "approve" | "reject") =>
      reviewListing(id!, { decision, note: note.trim() || null }),
    onSuccess: ({ listing }) => {
      queryClient.setQueryData(["admin-listing", id], { listing })
      queryClient.invalidateQueries({ queryKey: ["admin-listings"] })
      setNote("")
      toast.success(
        listing.status === "published"
          ? "Listing approved and published"
          : "Listing rejected, the host can fix it and resubmit"
      )
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (isLoading) {
    return <Text className="p-6">Loading…</Text>
  }
  if (error || !data) {
    return (
      <Text className="p-6 text-ui-fg-error">
        {(error as Error)?.message ?? "Listing not found"}
      </Text>
    )
  }

  const l = data.listing
  const badge = STATUS_BADGE[l.status]

  return (
    <div className="flex flex-col gap-y-3">
      <Link to="/listings" className="text-ui-fg-interactive txt-compact-small">
        ← All listings
      </Link>

      {l.status === "pending" && (
        <Container className="flex flex-col gap-3 px-6 py-4">
          <Heading level="h2">Review</Heading>
          <div className="flex flex-col gap-2">
            <Label htmlFor="review-note">Note to the host</Label>
            <Textarea
              id="review-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Required when rejecting: what should the host fix?"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="danger"
              disabled={review.isPending || !note.trim()}
              onClick={() => review.mutate("reject")}
            >
              Reject
            </Button>
            <Button
              variant="primary"
              isLoading={review.isPending}
              onClick={() => review.mutate("approve")}
            >
              Approve and publish
            </Button>
          </div>
        </Container>
      )}

      <Container className="divide-y p-0">
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <Heading level="h1">{l.title || "Untitled"}</Heading>
          <StatusBadge color={badge.color}>{badge.label}</StatusBadge>
        </div>
        {l.photos.length > 0 && (
          <div className="grid grid-cols-2 gap-2 px-6 py-4 md:grid-cols-4">
            {l.photos.map((p, i) => (
              <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
                <img
                  src={p.url}
                  alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`}
                  className="aspect-[4/3] w-full rounded object-cover"
                />
              </a>
            ))}
          </div>
        )}
        <Row label="Host" value={`${hostName(l)} (${l.host?.email ?? "—"})`} />
        <Row label="Submitted" value={formatDate(l.submitted_at)} />
        <Row label="Reviewed" value={formatDate(l.reviewed_at)} />
        {l.review_note && <Row label="Review note" value={l.review_note} />}
        {l.missing.length > 0 && (
          <Row label="Incomplete" value={l.missing.join(", ")} />
        )}
        <Row label="Property type" value={l.property_type} />
        <Row label="Description" value={l.description} />
        <Row
          label="Capacity"
          value={`${l.guests} guests · ${l.bedrooms} bedrooms · ${l.beds} beds · ${l.baths} baths`}
        />
        <Row label="Address" value={address(l)} />
        <Row label="Amenities" value={l.amenities.join(", ")} />
        <Row
          label="Price"
          value={
            l.price !== null
              ? `$${l.price} / night${l.cleaning_fee ? ` + $${l.cleaning_fee} cleaning` : ""}`
              : null
          }
        />
        <Row
          label="Booking"
          value={`${l.booking_mode === "instant" ? "Instant book" : "Request to book"} · check-in after ${l.check_in_time} · checkout by ${l.check_out_time} · min ${l.min_nights} nights`}
        />
        <Row label="Cancellation" value={l.cancellation_policy} />
        <Row label="House rules" value={l.house_rules} />
        {l.product_id && (
          <Row
            label="Product"
            value={<Link to={`/products/${l.product_id}`}>{l.product_id}</Link>}
          />
        )}
      </Container>
    </div>
  )
}

export const handle = {
  breadcrumb: () => "Listing",
}

export default ListingDetailPage
