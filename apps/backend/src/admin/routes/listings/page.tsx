import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Container,
  Heading,
  Select,
  StatusBadge,
  Table,
  Text,
} from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import {
  fetchListings,
  formatDate,
  hostName,
  STATUS_BADGE,
} from "../../lib/listings"

const PAGE_SIZE = 20

const FILTERS = [
  { value: "pending", label: "Pending review" },
  { value: "published", label: "Published" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Drafts" },
  { value: "closed", label: "Closed" },
  { value: "all", label: "All" },
]

// Moderation queue for stays posted by hosts: pending listings first, oldest
// submission at the top
const ListingsPage = () => {
  const navigate = useNavigate()
  const [status, setStatus] = useState("pending")
  const [page, setPage] = useState(0)

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-listings", status, page],
    queryFn: () => fetchListings(status, page * PAGE_SIZE, PAGE_SIZE),
  })

  const count = data?.count ?? 0

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <div>
          <Heading level="h1">Listings</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Stays posted by hosts. Approve a pending listing to publish it.
          </Text>
        </div>
        <div className="w-48">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(0)
            }}
          >
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {FILTERS.map((f) => (
                <Select.Item key={f.value} value={f.value}>
                  {f.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
      </div>

      {error ? (
        <Text className="px-6 py-4 text-ui-fg-error">
          {(error as Error).message}
        </Text>
      ) : (
        <>
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Listing</Table.HeaderCell>
                <Table.HeaderCell>Host</Table.HeaderCell>
                <Table.HeaderCell>Location</Table.HeaderCell>
                <Table.HeaderCell>Price / night</Table.HeaderCell>
                <Table.HeaderCell>Submitted</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data?.listings.map((listing) => (
                <Table.Row
                  key={listing.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/listings/${listing.id}`)}
                >
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      {listing.photos[0] ? (
                        <img
                          src={listing.photos[0].url}
                          alt=""
                          className="h-8 w-12 rounded object-cover"
                        />
                      ) : (
                        <div className="h-8 w-12 rounded bg-ui-bg-component" />
                      )}
                      <span>{listing.title || "Untitled"}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{hostName(listing)}</Table.Cell>
                  <Table.Cell>
                    {[listing.city, listing.province].filter(Boolean).join(", ") ||
                      "—"}
                  </Table.Cell>
                  <Table.Cell>
                    {listing.price !== null ? `$${listing.price}` : "—"}
                  </Table.Cell>
                  <Table.Cell>{formatDate(listing.submitted_at)}</Table.Cell>
                  <Table.Cell>
                    <StatusBadge color={STATUS_BADGE[listing.status].color}>
                      {STATUS_BADGE[listing.status].label}
                    </StatusBadge>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
          {!isLoading && !count && (
            <Text className="px-6 py-8 text-center text-ui-fg-subtle">
              No listings here.
            </Text>
          )}
          <Table.Pagination
            count={count}
            pageSize={PAGE_SIZE}
            pageIndex={page}
            pageCount={Math.max(1, Math.ceil(count / PAGE_SIZE))}
            canPreviousPage={page > 0}
            canNextPage={(page + 1) * PAGE_SIZE < count}
            previousPage={() => setPage((p) => p - 1)}
            nextPage={() => setPage((p) => p + 1)}
          />
        </>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Listings",
})

export default ListingsPage
