"use client"

import { useParams, useRouter } from "next/navigation"
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Description,
} from "@headlessui/react"
import { useEffect, useState, useTransition } from "react"

import { messageHost } from "@lib/data/inbox"
import { isOwnListing } from "@lib/data/listings"
import type { StayDetail } from "@lib/data/stays"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import useSessionPerson from "@modules/layout/components/use-session-person"
import { BTN, ROUTES } from "@modules/layout/site-map"
import { inboxHref } from "@modules/inbox/data"

// Longest message, as the backend allows (MAX_MESSAGE_LENGTH)
const MAX_MESSAGE = 2000

// "Message host" on the stay page: a guest writes to the host before booking.
// The first message starts an inquiry; later ones join the same conversation.
// Sending opens it in the inbox. Guests log in first; hosts don't see it on
// their own stay. Shown in the host section and, full width, in the reserve
// card.
export default function MessageHost({
  stay,
  className = "shrink-0",
  testId = "message-host",
}: {
  stay: StayDetail
  className?: string
  testId?: string
}) {
  const person = useSessionPerson()
  const router = useRouter()
  const { countryCode } = useParams()
  const [open, setOpen] = useState(false)
  const [body, setBody] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const first = stay.host?.first_name ?? "the host"

  // The host looking at their own stay has no one to write to
  const ownerKey = person?.isHost ? `${person.email}:${stay.id}` : null
  const [ownCheck, setOwnCheck] = useState<{
    key: string
    mine: boolean
  } | null>(null)
  const own = ownerKey
    ? ownCheck?.key === ownerKey
      ? ownCheck.mine
      : undefined
    : false

  useEffect(() => {
    if (!ownerKey) return
    let live = true
    isOwnListing(stay.id)
      .catch(() => false)
      .then((mine) => live && setOwnCheck({ key: ownerKey, mine }))
    return () => {
      live = false
    }
  }, [ownerKey, stay.id])

  if (!stay.host || own !== false) {
    return null
  }

  if (person === null) {
    return (
      <LocalizedClientLink
        href={ROUTES.signIn}
        className={`${BTN.secondary} ${className}`}
        data-testid={testId}
      >
        <Icon name="chat" className="w-5 h-5" strokeWidth={1.75} />
        <span>Log in to message host</span>
      </LocalizedClientLink>
    )
  }

  const send = () => {
    const text = body.trim()
    if (!text || pending) return
    setError(null)
    startTransition(async () => {
      const res = await messageHost(stay.id, text)
      if (!res.transaction) {
        setError(res.error)
        return
      }
      router.push(`/${countryCode}${inboxHref("customer", res.transaction.id)}`)
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={person === undefined}
        className={`${BTN.secondary} ${className}`}
        data-testid={testId}
      >
        <Icon name="chat" className="w-5 h-5" strokeWidth={1.75} />
        <span>Message host</span>
      </button>

      <Dialog
        open={open}
        onClose={() => !pending && setOpen(false)}
        className="relative z-[75]"
      >
        <div className="fixed inset-0 bg-on-surface/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-gutter-md">
          <DialogPanel
            data-testid="message-host-dialog"
            className="w-full max-w-lg rounded-md bg-surface-lowest border border-outline-variant shadow-xl"
          >
            <form
              className="flex flex-col gap-gutter-lg p-gutter-xl"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
            >
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <DialogTitle className="text-title-lg text-on-surface">
                    Message {first}
                  </DialogTitle>
                  <Description className="text-body-sm text-on-surface-variant text-pretty">
                    Ask about {stay.title} before you book. Dates aren&apos;t
                    held until you send a request.
                  </Description>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  disabled={pending}
                  onClick={() => setOpen(false)}
                  className={`${BTN.icon} shrink-0`}
                >
                  <Icon name="x" className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="message-host-body"
                  className="text-label-lg text-on-surface"
                >
                  Your message
                </label>
                <textarea
                  id="message-host-body"
                  rows={5}
                  required
                  value={body}
                  maxLength={MAX_MESSAGE}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={`Hi ${first}, is the cabin a good fit for…`}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "message-host-error" : undefined}
                  className="w-full resize-y rounded border border-outline-variant bg-surface-low px-gutter-lg py-gutter-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-lowest focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  data-testid="message-host-body"
                />
                {error && (
                  <p
                    id="message-host-error"
                    role="alert"
                    className="text-body-sm text-error"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={pending}
                  className={BTN.ghost}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending || !body.trim()}
                  className={BTN.primary}
                  data-testid="message-host-send"
                >
                  <Icon
                    name="send"
                    className="w-5 h-5 rotate-90"
                    strokeWidth={1.75}
                  />
                  <span>{pending ? "Sending…" : "Send message"}</span>
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}
