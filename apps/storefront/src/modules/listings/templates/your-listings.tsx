"use client"

import { useState, useTransition } from "react"

import {
  closeListing,
  deleteListing,
  submitListing,
  type Listing,
} from "@lib/data/listings"
import ConfirmDialog from "@modules/common/components/confirm-dialog"
import { FormAlert } from "@modules/common/components/form"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BADGE, BTN, CARD, CHIP, ROUTES, TILE } from "@modules/layout/site-map"

import { BOOKING_MODES, CANCEL_POLICIES, LISTING_STEPS } from "../data"

// "Your listings" (design/pug/components/listing/manage.pug, page 17): the host's
// listings with their status and actions. Bookings, requests and payouts are not
// built yet, so the design's summary tiles and per-listing booking stats are left out;
// the tiles show the listing's own facts instead. Actions: edit (any status but in
// review), close (published: it becomes a draft, and opening it again goes through
// review) and delete (any status). Availability is not built yet.

type Status = Listing["status"]
type Filter = "all" | "published" | "review" | "drafts"

const STATUS: Record<Status, { label: string; badge: string; filter: Filter }> = {
  published: { label: "Published", badge: BADGE.success, filter: "published" },
  proposed: { label: "In review", badge: BADGE.info, filter: "review" },
  draft: { label: "Draft", badge: BADGE.neutral, filter: "drafts" },
  rejected: {
    label: "Needs changes",
    badge: "bg-error-container text-error-on-container",
    filter: "drafts",
  },
}

const FILTERS: [Filter, string][] = [
  ["all", "All"],
  ["published", "Published"],
  ["review", "In review"],
  ["drafts", "Drafts"],
]

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
const labelOf = (choices: { value: string; label: string }[], value: string) =>
  choices.find((c) => c.value === value)?.label ?? value
const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const edited = (date: string) => `Edited ${shortDate(date)}`
const place = (l: Listing) =>
  l.city && l.province ? `${l.city}, ${l.province}` : "No address yet"
const editHref = (l: Listing) => `${ROUTES.newListing}?id=${l.id}`

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`${BADGE.base} ${STATUS[status].badge}`}>
      {STATUS[status].label}
    </span>
  )
}

function Cover({ listing }: { listing: Listing }) {
  const cover = listing.photos[0]?.url
  const faded =
    listing.status === "draft" || listing.status === "rejected" ? "opacity-60" : ""

  return (
    <div className="relative aspect-[16/10] sm:aspect-auto sm:min-h-full bg-surface-container">
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover ${faded}`}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-on-surface-variant">
          <Icon name="camera" className="w-8 h-8" strokeWidth={1.5} />
        </span>
      )}
      <span className="absolute top-gutter-sm left-gutter-sm">
        <StatusBadge status={listing.status} />
      </span>
    </div>
  )
}

function Title({ listing, meta }: { listing: Listing; meta: string }) {
  return (
    <div className="flex flex-col gap-gutter-xs min-w-0">
      <h3 className="text-title-lg text-on-surface break-words">
        {listing.title || "Untitled listing"}
      </h3>
      <p className="text-body-sm text-on-surface-variant">{meta}</p>
    </div>
  )
}

// Draft or rejected: progress through the wizard and what to do next
function DraftBody({
  listing,
  busy,
  onSubmit,
  onDelete,
}: {
  listing: Listing
  busy: boolean
  onSubmit: () => void
  onDelete: () => void
}) {
  const rejected = listing.status === "rejected"
  const total = LISTING_STEPS.length
  const done = total - listing.missing.length
  const next = LISTING_STEPS.find((s) => listing.missing.includes(s.key))

  return (
    <div className="p-gutter-lg flex flex-col gap-gutter-md min-w-0">
      <Title listing={listing} meta={`${place(listing)} · ${edited(listing.updated_at)}`} />

      {rejected ? (
        <div className="rounded-sm bg-error-container text-error-on-container p-gutter-sm flex flex-col gap-gutter-xs">
          <p className="text-label-sm">What to fix</p>
          <p className="text-body-sm whitespace-pre-line break-words">
            {listing.review_note || "Our team asked for changes."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex justify-between gap-gutter-md text-label-md text-on-surface-variant">
            <span>
              {done} of {total} steps done
            </span>
            <span>{next ? `Next: ${next.label}` : "Ready to submit"}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Steps done"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            className="h-1.5 rounded-full bg-surface-container overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(done / total) * 100}%` }}
            />
          </div>
        </div>
      )}

      <p className="text-body-sm text-on-surface-variant">
        {rejected
          ? "Fix what our team noted and send it for review again."
          : next
            ? "Only you can see drafts. Finish the steps to publish it."
            : "Only you can see drafts. Send it for review to publish it."}
      </p>

      <div className="flex flex-wrap items-center gap-gutter-sm mt-auto">
        {/* A complete draft goes to review from here, no need to walk the wizard */}
        {!rejected && !next ? (
          <>
            <button
              type="button"
              onClick={onSubmit}
              disabled={busy}
              aria-busy={busy}
              className={`${BTN.primary} disabled:opacity-50`}
              data-testid="listing-submit"
            >
              <Icon name="send" className="w-4 h-4" />
              <span>{busy ? "Sending…" : "Submit for review"}</span>
            </button>
            <LocalizedClientLink href={editHref(listing)} className={BTN.ghost}>
              Edit listing
            </LocalizedClientLink>
          </>
        ) : (
          <LocalizedClientLink href={editHref(listing)} className={BTN.primary}>
            {rejected ? "Fix and resubmit" : "Continue editing"}
          </LocalizedClientLink>
        )}
        <DeleteAction busy={busy} onDelete={onDelete} draft={!rejected} />
      </div>
    </div>
  )
}

// Delete after a warning dialog: deleting can't be undone
function DeleteAction({
  busy,
  onDelete,
  draft,
}: {
  busy: boolean
  onDelete: () => void
  draft?: boolean
}) {
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={busy}
        className={`${BTN.ghost} !text-error disabled:opacity-50`}
      >
        <Icon name="trash" className="w-4 h-4" strokeWidth={1.75} />
        <span>{draft ? "Delete draft" : "Delete"}</span>
      </button>
      <ConfirmDialog
        open={confirming}
        danger
        title={draft ? "Delete this draft?" : "Delete this listing?"}
        confirmLabel={draft ? "Delete draft" : "Delete listing"}
        cancelLabel="Keep it"
        onConfirm={() => {
          setConfirming(false)
          onDelete()
        }}
        onCancel={() => setConfirming(false)}
        data-testid="delete-listing-confirm"
      >
        <p>
          {draft
            ? "The draft and its photos are removed."
            : "It leaves search and can't be booked, and its photos are removed."}
        </p>
        <p className="mt-gutter-sm">This can&apos;t be undone.</p>
      </ConfirmDialog>
    </>
  )
}

// Close after a confirmation dialog: a closed listing is a draft again, so it
// goes back through review before it can be booked
function CloseAction({ busy, onClose }: { busy: boolean; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={busy}
        aria-busy={busy}
        className={`${BTN.ghost} disabled:opacity-50`}
      >
        Close listing
      </button>
      <ConfirmDialog
        open={confirming}
        title="Close this listing?"
        confirmLabel="Close listing"
        cancelLabel="Keep it open"
        onConfirm={() => {
          setConfirming(false)
          onClose()
        }}
        onCancel={() => setConfirming(false)}
        data-testid="close-listing-confirm"
      >
        <p>
          It leaves search and can&apos;t be booked. Confirmed stays still happen.
        </p>
        <p className="mt-gutter-sm">
          To open it again you&apos;ll send it for review, and it goes live once our team
          approves it.
        </p>
      </ConfirmDialog>
    </>
  )
}

// Published or in review: the listing's facts and its actions
function ListedBody({
  listing,
  busy,
  onClose,
  onDelete,
}: {
  listing: Listing
  busy: boolean
  onClose: () => void
  onDelete: () => void
}) {
  const { status } = listing
  const facts = [
    {
      label: "Sleeps",
      value: `${plural(listing.guests, "guest")} · ${plural(listing.bedrooms, "bedroom")}`,
    },
    { label: "Minimum stay", value: plural(listing.min_nights, "night") },
    {
      label: "Cancellation",
      value: labelOf(CANCEL_POLICIES, listing.cancellation_policy),
    },
  ]

  return (
    <div className="p-gutter-lg flex flex-col gap-gutter-md min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <Title
          listing={listing}
          meta={[
            place(listing),
            labelOf(BOOKING_MODES, listing.booking_mode),
            status === "published" && listing.reviewed_at
              ? `Live since ${shortDate(listing.reviewed_at)}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        {listing.price !== null && (
          <p className="shrink-0 text-on-surface">
            <span className="text-title-lg tabular-nums">
              ${listing.price.toLocaleString("en-US")}
            </span>
            <span className="text-body-sm text-on-surface-variant"> / night</span>
          </p>
        )}
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter-sm">
        {facts.map((f) => (
          <div key={f.label} className={`${TILE} p-gutter-sm`}>
            <dt className="text-label-sm text-on-surface-variant">{f.label}</dt>
            <dd className="text-label-lg text-on-surface truncate">{f.value}</dd>
          </div>
        ))}
      </dl>

      {status === "proposed" && (
        <div className="rounded-sm bg-primary-subtle text-primary p-gutter-sm flex items-start gap-gutter-sm">
          <Icon name="clock" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
          <div className="flex flex-col gap-gutter-xs">
            <p className="text-label-lg">
              In review
              {listing.submitted_at && ` since ${shortDate(listing.submitted_at)}`}
            </p>
            <p className="text-body-sm text-on-surface-variant">
              Our team checks every new listing before it goes live, usually within one business
              day. If something needs a change, you&apos;ll see our note here.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-gutter-sm mt-auto">
        {/* In review the listing is locked: only deleting (withdrawing) it is possible */}
        {status !== "proposed" && (
          <LocalizedClientLink href={editHref(listing)} className={BTN.secondary}>
            <Icon name="cog" className="w-4 h-4" strokeWidth={1.75} />
            <span>Edit listing</span>
          </LocalizedClientLink>
        )}
        {status === "published" && listing.handle && (
          <LocalizedClientLink href={`${ROUTES.stays}/${listing.handle}`} className={BTN.ghost}>
            <Icon name="eye" className="w-4 h-4" strokeWidth={1.75} />
            <span>View</span>
          </LocalizedClientLink>
        )}
        {status === "published" && <CloseAction busy={busy} onClose={onClose} />}
        <span className="sm:ml-auto">
          <DeleteAction busy={busy} onDelete={onDelete} />
        </span>
      </div>
    </div>
  )
}

function ListingsEmpty() {
  return (
    <div className={`${CARD} p-section flex flex-col items-center gap-gutter-md text-center`}>
      <span className="w-14 h-14 rounded-full bg-primary-subtle text-primary flex items-center justify-center">
        <Icon name="home" className="w-7 h-7" strokeWidth={1.75} />
      </span>
      <h2 className="text-title-lg text-on-surface">No listings yet</h2>
      <p className="text-body-md text-on-surface-variant max-w-md text-pretty">
        Share your cabin with travelers looking for quiet places. It takes about 15 minutes.
      </p>
      <LocalizedClientLink href={ROUTES.newListing} className={BTN.primary}>
        <Icon name="plus" className="w-4 h-4" />
        <span>Post a new listing</span>
      </LocalizedClientLink>
    </div>
  )
}

export default function YourListings({ listings: initial }: { listings: Listing[] }) {
  const [listings, setListings] = useState(initial)
  const [filter, setFilter] = useState<Filter>("all")
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  if (!listings.length) {
    return <ListingsEmpty />
  }

  const count = (f: Filter) =>
    f === "all" ? listings.length : listings.filter((l) => STATUS[l.status].filter === f).length
  const shown = listings.filter((l) => filter === "all" || STATUS[l.status].filter === filter)

  const run = (id: string, action: () => Promise<{ error?: string }>, apply: () => void) => {
    setError(null)
    setBusyId(id)
    startTransition(async () => {
      const result = await action()
      setBusyId(null)
      if (result.error) {
        setError(result.error)
        return
      }
      apply()
    })
  }

  const close = (l: Listing) => {
    let updated: Listing | undefined
    run(
      l.id,
      async () => {
        const result = await closeListing(l.id)
        updated = result.listing
        return result
      },
      () => setListings((all) => all.map((x) => (x.id === l.id && updated ? updated : x)))
    )
  }

  const submit = (l: Listing) => {
    let updated: Listing | undefined
    run(
      l.id,
      async () => {
        const result = await submitListing(l.id)
        updated = result.listing
        return result
      },
      () => setListings((all) => all.map((x) => (x.id === l.id && updated ? updated : x)))
    )
  }

  const remove = (l: Listing) =>
    run(
      l.id,
      () => deleteListing(l.id),
      () => setListings((all) => all.filter((x) => x.id !== l.id))
    )

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div role="group" aria-label="Filter listings" className="flex flex-wrap gap-gutter-xs">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`${CHIP.base} ${CHIP.off} aria-[pressed=true]:bg-primary aria-[pressed=true]:border-primary aria-[pressed=true]:text-on-primary`}
            >
              <span>{label}</span>
              <span className="tabular-nums opacity-70">{count(key)}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <FormAlert tone="error" title="That didn't work">
          {error}
        </FormAlert>
      )}

      {shown.length ? (
        <ul className="flex flex-col gap-gutter-md">
          {shown.map((l) => {
            const draft = l.status === "draft" || l.status === "rejected"
            return (
              <li
                key={l.id}
                data-testid="listing-row"
                className={`${CARD} overflow-hidden grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] md:grid-cols-[240px_minmax(0,1fr)]`}
              >
                <Cover listing={l} />
                {draft ? (
                  <DraftBody
                    listing={l}
                    busy={busyId === l.id}
                    onSubmit={() => submit(l)}
                    onDelete={() => remove(l)}
                  />
                ) : (
                  <ListedBody
                    listing={l}
                    busy={busyId === l.id}
                    onClose={() => close(l)}
                    onDelete={() => remove(l)}
                  />
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className={`${CARD} p-gutter-xl text-center text-body-md text-on-surface-variant`}>
          No listings with this status.
        </p>
      )}
    </div>
  )
}
