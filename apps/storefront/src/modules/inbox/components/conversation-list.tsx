"use client"

import { useState } from "react"

import type { InboxConversation, InboxRole } from "@lib/data/inbox"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Avatar from "@modules/layout/components/avatar"
import { CHIP } from "@modules/layout/site-map"

import {
  bookingDates,
  FILTERS,
  inboxHref,
  listTime,
  matchesFilter,
  type InboxFilter,
} from "../data"
import StateBadge from "./state-badge"

const personOf = (c: InboxConversation) => ({
  name: c.person.name,
  initials: c.person.initials,
  avatarUrl: c.person.avatar_url,
})

// The conversations with their filters (+inboxListItem in the design)
export default function ConversationList({
  role,
  conversations,
  selectedId,
}: {
  role: InboxRole
  conversations: InboxConversation[]
  selectedId: string | null
}) {
  const [filter, setFilter] = useState<InboxFilter>("all")
  const shown = conversations.filter((c) => matchesFilter(c, filter))
  const unread = conversations.filter((c) => c.unread > 0).length

  return (
    <>
      <div className="flex flex-col gap-gutter-sm p-gutter-md border-b border-outline-variant">
        <div role="group" aria-label="Filter conversations" className="flex flex-wrap gap-gutter-xs">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`${CHIP.base} ${CHIP.off} aria-[pressed=true]:bg-primary aria-[pressed=true]:border-primary aria-[pressed=true]:text-on-primary`}
            >
              <span>{f.label}</span>
              <span className="tabular-nums opacity-70">
                {conversations.filter((c) => matchesFilter(c, f.key)).length}
              </span>
            </button>
          ))}
        </div>
        <p className="text-label-sm text-on-surface-variant">
          {conversations.length} conversation{conversations.length === 1 ? "" : "s"} · {unread} unread
        </p>
      </div>

      <ul className="flex-1 min-h-0 overflow-y-auto p-gutter-sm flex flex-col gap-1">
        {shown.map((c) => {
          const last = c.last_message
          const preview = last ? (last.mine ? `You: ${last.body}` : last.body) : ""
          const isUnread = c.unread > 0
          return (
            <li key={c.id}>
              <LocalizedClientLink
                href={inboxHref(role, c.id)}
                scroll={false}
                aria-current={c.id === selectedId ? "true" : "false"}
                data-unread={isUnread ? "true" : "false"}
                data-testid="inbox-conversation"
                className="group/item w-full text-left flex gap-gutter-md p-gutter-md rounded hover:bg-surface-low aria-[current=true]:bg-primary-subtle transition-colors duration-state-change"
              >
                <Avatar person={personOf(c)} className="w-11 h-11" />
                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <span className="flex items-baseline justify-between gap-gutter-sm">
                    <span className="truncate text-label-lg text-on-surface group-data-[unread=true]/item:font-semibold">
                      {c.person.name}
                    </span>
                    <time
                      dateTime={c.last_activity_at}
                      suppressHydrationWarning
                      className="shrink-0 text-label-sm text-on-surface-variant tabular-nums"
                    >
                      {listTime(c.last_activity_at)}
                    </time>
                  </span>
                  <span className="flex items-center justify-between gap-gutter-sm">
                    <span className="truncate text-body-sm text-on-surface-variant">
                      {c.stay.title}
                      {c.booking ? ` · ${bookingDates(c.booking).replace(/, \d{4}$/, "")}` : ""}
                    </span>
                    <StateBadge state={c.state} />
                  </span>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="flex-1 truncate text-body-sm text-on-surface-variant group-data-[unread=true]/item:text-on-surface">
                      {preview}
                    </span>
                    {isUnread && (
                      <>
                        <span className="w-2.5 h-2.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
                        <span className="sr-only">Unread</span>
                      </>
                    )}
                  </span>
                </span>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && (
        <p className="p-gutter-lg text-body-sm text-on-surface-variant text-center">
          Nothing here right now.
        </p>
      )}
    </>
  )
}
