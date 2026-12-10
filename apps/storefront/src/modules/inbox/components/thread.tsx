"use client"

import { useEffect, useRef, useState, useTransition } from "react"

import { sendMessage, type InboxThread } from "@lib/data/inbox"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Avatar from "@modules/layout/components/avatar"
import Icon from "@modules/layout/components/icon"
import { BTN } from "@modules/layout/site-map"

import { bookingDates, messageTime } from "../data"
import StateBadge from "./state-badge"
import StayDetails from "./stay-details"

// Longest message, as the backend allows (MAX_MESSAGE_LENGTH)
const MAX_MESSAGE = 2000

// One conversation: header, the details (below 1400px), messages and the
// composer (+inboxThread in the design)
export default function Thread({
  thread,
  backHref,
  onSent,
}: {
  thread: InboxThread
  backHref: string
  onSent: (thread: InboxThread) => void
}) {
  const person = {
    name: thread.person.name,
    initials: thread.person.initials,
    avatarUrl: thread.person.avatar_url,
  }
  const first = thread.person.first_name
  const box = useRef<HTMLDivElement>(null)
  const [body, setBody] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // Newest at the bottom, in view
  const count = thread.messages.length
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [count])

  const send = () => {
    const text = body.trim()
    if (!text || pending) return
    setError(null)
    startTransition(async () => {
      const res = await sendMessage(thread.id, text)
      if (!res.transaction) {
        setError(res.error)
        return
      }
      setBody("")
      onSent(res.transaction)
    })
  }

  return (
    <section
      aria-label={`Conversation with ${thread.person.name}`}
      className="flex flex-col h-full min-h-0"
      data-testid="inbox-thread"
    >
      <div className="flex items-center gap-gutter-md px-gutter-md md:px-gutter-lg py-gutter-md border-b border-outline-variant">
        <LocalizedClientLink
          href={backHref}
          scroll={false}
          aria-label="Back to conversations"
          className={`${BTN.icon} xl:hidden shrink-0`}
        >
          <Icon name="arrowLeft" className="w-5 h-5" />
        </LocalizedClientLink>
        <Avatar person={person} className="w-10 h-10" />
        <div className="flex-1 min-w-0">
          <h2 className="text-title-sm text-on-surface truncate">{thread.person.name}</h2>
          <p className="text-body-sm text-on-surface-variant truncate">
            {thread.stay.title}
            {thread.booking ? ` · ${bookingDates(thread.booking)}` : ""}
          </p>
        </div>
        <StateBadge state={thread.state} />
      </div>

      <details className="group/sum min-[1400px]:hidden border-b border-outline-variant">
        <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-gutter-md min-h-11 px-gutter-md md:px-gutter-lg text-label-lg text-on-surface">
          <span>{thread.booking ? "Booking details" : "Stay details"}</span>
          <Icon
            name="chevronDown"
            className="w-4 h-4 text-on-surface-variant group-open/sum:rotate-180 transition-transform"
          />
        </summary>
        <div className="px-gutter-md md:px-gutter-lg pb-gutter-lg">
          <StayDetails conversation={thread} />
        </div>
      </details>

      <div
        ref={box}
        className="flex-1 min-h-0 overflow-y-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md"
        data-testid="inbox-messages"
      >
        {thread.messages.map((m) =>
          m.type === "system" ? (
            <div
              key={m.id}
              className="flex items-center gap-gutter-sm text-label-sm text-on-surface-variant"
            >
              <span className="flex-1 border-t border-outline-variant" />
              <Icon name="checkCircle" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="text-center" suppressHydrationWarning>
                {m.body} · {messageTime(m.created_at)}
              </span>
              <span className="flex-1 border-t border-outline-variant" />
            </div>
          ) : (
            <div
              key={m.id}
              className={`flex items-end gap-gutter-sm ${m.mine ? "justify-end" : ""}`}
            >
              {!m.mine && <Avatar person={person} className="w-8 h-8" />}
              <div
                className={`max-w-[85%] md:max-w-[70%] flex flex-col gap-1 ${m.mine ? "items-end" : "items-start"}`}
              >
                <p
                  className={`px-gutter-md py-gutter-sm rounded-lg text-body-md text-pretty whitespace-pre-line break-words ${
                    m.mine
                      ? "bg-primary text-on-primary rounded-br-sm"
                      : "bg-surface-low border border-outline-variant text-on-surface rounded-bl-sm"
                  }`}
                >
                  {m.body}
                </p>
                <time
                  dateTime={m.created_at}
                  suppressHydrationWarning
                  className="text-label-sm text-on-surface-variant tabular-nums"
                >
                  {messageTime(m.created_at)}
                </time>
              </div>
            </div>
          )
        )}
      </div>

      <form
        className="border-t border-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <div className="flex items-end gap-gutter-sm">
          <label htmlFor={`reply-${thread.id}`} className="sr-only">
            Message {first}
          </label>
          <textarea
            id={`reply-${thread.id}`}
            rows={1}
            value={body}
            maxLength={MAX_MESSAGE}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder={`Message ${first}…`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `reply-${thread.id}-error` : undefined}
            className="flex-1 resize-none min-h-11 max-h-32 rounded-md border border-outline-variant bg-surface-lowest px-gutter-md py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            data-testid="inbox-composer"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={pending || !body.trim()}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary hover:bg-primary-hover text-on-primary shrink-0 transition-colors duration-state-change disabled:opacity-50"
            data-testid="inbox-send"
          >
            <Icon name="send" className="w-5 h-5 rotate-90" strokeWidth={1.75} />
          </button>
        </div>
        {error && (
          <p id={`reply-${thread.id}-error`} role="alert" className="text-body-sm text-error">
            {error}
          </p>
        )}
      </form>
    </section>
  )
}
