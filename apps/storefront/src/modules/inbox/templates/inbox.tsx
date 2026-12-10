"use client"

import { useRouter } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

import {
  markConversationRead,
  type InboxConversation,
  type InboxRole,
  type InboxThread,
} from "@lib/data/inbox"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { announceSessionChange } from "@modules/layout/components/use-session-person"
import { BTN, CARD, CHIP } from "@modules/layout/site-map"

import ConversationList from "../components/conversation-list"
import StayDetails from "../components/stay-details"
import Thread from "../components/thread"
import { inboxHref, ROLE_COPY } from "../data"

// The xl breakpoint: list and thread side by side
const DESKTOP = "(min-width: 1280px)"

// Space left under the card, at the bottom of the window
const BOTTOM_GAP = 32

// Inbox (design pages 12 and 13, +inbox in design/pug/components/inbox/inbox.pug): one
// account sees its orders (as guest) and, once it hosts, its sales. From xl: list ·
// thread, from 1400px also the stay column. Below xl: the list, or the thread when
// one is opened (?t=<id>), with a back link.
export default function Inbox({
  role,
  hosting,
  unread: unreadByRole,
  conversations,
  thread,
  opened,
}: {
  role: InboxRole
  // Has listings: gets the Sales tab
  hosting: boolean
  // Unread messages on each side: a dot on the Orders / Sales tab
  unread: Record<InboxRole, number>
  conversations: InboxConversation[]
  thread: InboxThread | null
  // A conversation was picked (?t=), not just the first one shown
  opened: boolean
}) {
  const router = useRouter()
  // The thread as the last send returned it, until the page brings a newer one
  const [latest, setLatest] = useState<{
    base: InboxThread | null
    value: InboxThread
  } | null>(null)
  const shown = latest && latest.base === thread ? latest.value : thread
  const threadId = thread?.id
  const unread = thread?.unread ?? 0

  // Opening a conversation reads it: on desktop the first one is open too
  useEffect(() => {
    if (!threadId || !unread) return
    if (!opened && !window.matchMedia(DESKTOP).matches) return
    markConversationRead(threadId).then((res) => {
      if (!res.transaction) return
      router.refresh()
      // The header asks again how many are unread
      announceSessionChange()
    })
  }, [threadId, unread, opened, router])

  // From lg the card reaches the bottom of the window, wherever it starts
  // (the heading and the Orders / Sales tabs above it vary), so the composer
  // is always in view. Below lg it grows with the page.
  const card = useRef<HTMLDivElement>(null)
  const hasCard = conversations.length > 0
  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    const fit = () => {
      const top = el.getBoundingClientRect().top + window.scrollY
      el.style.setProperty(
        "--inbox-h",
        `${Math.round(window.innerHeight - top - BOTTOM_GAP)}px`
      )
    }
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [hasCard, hosting])

  const copy = ROLE_COPY[role]

  return (
    <div className="flex flex-col gap-gutter-lg" data-testid="inbox">
      {hosting && (
        <nav aria-label="Inbox" className="flex gap-gutter-sm">
          {(["customer", "provider"] as const).map((r) => (
            <LocalizedClientLink
              key={r}
              href={inboxHref(r)}
              aria-current={r === role ? "page" : undefined}
              className={`${CHIP.base} ${r === role ? CHIP.on : CHIP.off}`}
              data-testid={`inbox-tab-${r}`}
            >
              <span>{ROLE_COPY[r].tab}</span>
              {unreadByRole[r] > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-accent"
                    data-testid="unread-dot"
                  />
                  <span className="sr-only">, {unreadByRole[r]} unread</span>
                </>
              )}
            </LocalizedClientLink>
          ))}
        </nav>
      )}

      {conversations.length === 0 ? (
        <div
          className={`${CARD} p-section flex flex-col items-center gap-gutter-md text-center`}
          data-testid="inbox-empty"
        >
          <span className="w-14 h-14 rounded-full bg-primary-subtle text-primary flex items-center justify-center">
            <Icon name="chat" className="w-7 h-7" strokeWidth={1.75} />
          </span>
          <h2 className="text-title-lg text-on-surface">{copy.empty.title}</h2>
          <p className="text-body-md text-on-surface-variant max-w-md text-pretty">
            {copy.empty.text}
          </p>
          <LocalizedClientLink href={copy.empty.link[1]} className={BTN.primary}>
            {copy.empty.link[0]}
          </LocalizedClientLink>
        </div>
      ) : (
        <div
          ref={card}
          data-view={opened ? "thread" : "list"}
          className={`group/inbox ${CARD} overflow-hidden scroll-mt-24 grid grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)] min-[1400px]:grid-cols-[300px_minmax(0,1fr)_300px] lg:h-[var(--inbox-h,calc(100dvh-16rem))] lg:min-h-[480px]`}
        >
          <div className="flex flex-col min-h-0 xl:border-r border-outline-variant max-xl:group-data-[view=thread]/inbox:hidden">
            <ConversationList
              role={role}
              conversations={conversations}
              selectedId={shown?.id ?? null}
            />
          </div>

          <div className="min-h-0 flex-col max-lg:min-h-[70vh] max-xl:hidden max-xl:group-data-[view=thread]/inbox:flex xl:flex">
            {shown && (
              <Thread
                key={shown.id}
                thread={shown}
                backHref={inboxHref(role)}
                onSent={(next) => {
                  setLatest({ base: thread, value: next })
                  router.refresh()
                  announceSessionChange()
                }}
              />
            )}
          </div>

          <div className="hidden min-[1400px]:block min-h-0 overflow-y-auto border-l border-outline-variant">
            {shown && (
              <aside aria-label="Stay details" className="flex flex-col gap-gutter-md p-gutter-lg">
                <h2 className="text-title-md text-on-surface">
                  {shown.booking ? "Booking details" : "Stay details"}
                </h2>
                <StayDetails conversation={shown} />
              </aside>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
