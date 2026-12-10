// Labels and formatting for the inbox (design/pug/components/inbox/data.pug)
import type {
  InboxConversation,
  InboxRole,
  TransactionState,
} from "@lib/data/inbox"
import type { IconName } from "@modules/layout/components/icon"
import { BADGE, ROUTES } from "@modules/layout/site-map"
import { formatDay } from "@modules/stays/data"

// Badge of a transaction's state (TX_STATUS in the design)
export const STATE_BADGE: Record<
  TransactionState,
  { label: string; tone: keyof typeof BADGE }
> = {
  inquiry: { label: "Inquiry", tone: "info" },
  requested: { label: "Request", tone: "superhost" },
  accepted: { label: "Confirmed", tone: "success" },
  completed: { label: "Completed", tone: "muted" },
  declined: { label: "Declined", tone: "muted" },
  expired: { label: "Expired", tone: "muted" },
  cancelled: { label: "Cancelled", tone: "muted" },
  closed: { label: "Closed", tone: "muted" },
}

// The inbox on one side, with a conversation open
export const inboxHref = (role: InboxRole, id?: string) => {
  const params = new URLSearchParams()
  params.set("role", role)
  if (id) params.set("t", id)
  const query = params.toString()
  return `${ROUTES.inbox}${query ? `?${query}` : ""}`
}

export type InboxFilter = "all" | "unread" | "requested" | "accepted"

export const FILTERS: { key: InboxFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "requested", label: "Requests" },
  { key: "accepted", label: "Bookings" },
]

export const matchesFilter = (c: InboxConversation, filter: InboxFilter) =>
  filter === "all" ? true : filter === "unread" ? c.unread > 0 : c.state === filter

// Per side: the tab, and what an empty inbox says (INBOX_ROLES in the design)
export const ROLE_COPY: Record<
  InboxRole,
  {
    tab: string
    empty: { title: string; text: string; link: [string, string] }
  }
> = {
  customer: {
    tab: "Orders",
    empty: {
      title: "No messages yet",
      text: "Ask a host a question or send a booking request, and the conversation will appear here.",
      link: ["Explore stays", ROUTES.search],
    },
  },
  provider: {
    tab: "Sales",
    empty: {
      title: "No requests yet",
      text: "When travelers ask about your cabins or request dates, you'll answer them here.",
      link: ["Your listings", ROUTES.listings],
    },
  },
}

// Note under the stay details: where the conversation stands
export const stateNote = (
  c: InboxConversation
): { icon: IconName; text: string } | null => {
  if (c.state === "inquiry") {
    return c.role === "customer"
      ? { icon: "info", text: "No booking yet. Dates aren't held until you send a request." }
      : { icon: "info", text: `No booking yet. ${c.person.first_name} can send a request after your reply.` }
  }
  if (c.state === "closed") {
    return { icon: "info", text: "This conversation was closed without a booking. You can still write here." }
  }
  return null
}

// "Dec 18–21, 2026" (or across months, "Dec 30 – Jan 2, 2027")
export const bookingDates = (booking: NonNullable<InboxConversation["booking"]>) => {
  const [inY, inM] = booking.check_in.split("-")
  const [outY, outM] = booking.check_out.split("-")
  if (inY === outY && inM === outM) {
    return `${formatDay(booking.check_in, { year: false })}–${Number(booking.check_out.slice(8))}, ${outY}`
  }
  return `${formatDay(booking.check_in, { year: inY !== outY })} – ${formatDay(booking.check_out)}`
}

export const nights = (booking: NonNullable<InboxConversation["booking"]>) =>
  Math.round(
    (Date.parse(`${booking.check_out}T00:00:00Z`) -
      Date.parse(`${booking.check_in}T00:00:00Z`)) /
      86_400_000
  )

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

const clock = (d: Date) =>
  d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

const date = (d: Date, now: Date) =>
  d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  })

const yesterdayOf = (now: Date) => {
  const y = new Date(now)
  y.setDate(now.getDate() - 1)
  return y
}

// In the list: "9:14 AM" today, "Yesterday", "Nov 1", "Nov 1, 2025"
export const listTime = (iso: string, now = new Date()) => {
  const d = new Date(iso)
  if (sameDay(d, now)) return clock(d)
  if (sameDay(d, yesterdayOf(now))) return "Yesterday"
  return date(d, now)
}

// Under a message: "9:14 AM" today, "Yesterday, 8:02 AM", "Nov 4, 7:40 PM"
export const messageTime = (iso: string, now = new Date()) => {
  const d = new Date(iso)
  if (sameDay(d, now)) return clock(d)
  if (sameDay(d, yesterdayOf(now))) return `Yesterday, ${clock(d)}`
  return `${date(d, now)}, ${clock(d)}`
}
