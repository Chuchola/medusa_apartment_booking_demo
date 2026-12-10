import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

import type { ListingPhoto } from "../../modules/listing/constants"
import { TRANSACTION_MODULE } from "../../modules/transaction"
import type {
  MessageType,
  Role,
  TransactionState,
} from "../../modules/transaction/constants"
import type TransactionModuleService from "../../modules/transaction/service"
import { publicHost, type StayHost } from "./stays"

// The inbox (the storefront's /account/inbox): a customer's transactions as
// guest (orders) or as host (sales), each with its thread. The other side is
// shown by first name and last initial, never by email.

export type InboxRole = "customer" | "provider"

const PERSON_FIELDS = (alias: "customer" | "provider") => [
  `${alias}.id`,
  `${alias}.first_name`,
  `${alias}.last_name`,
  `${alias}.metadata`,
  `${alias}.created_at`,
]

const TRANSACTION_FIELDS = [
  "id",
  "state",
  "customer_id",
  "provider_id",
  "listing_id",
  "created_at",
  "updated_at",
  "booking.check_in",
  "booking.check_out",
  "booking.guests",
  "booking.status",
  "messages.id",
  "messages.type",
  "messages.body",
  "messages.sender_role",
  "messages.recipient_role",
  "messages.read_at",
  "messages.created_at",
  "listing.id",
  "listing.city",
  "listing.province",
  "listing.photos",
  "listing.product.title",
  "listing.product.handle",
  "listing.product.status",
  ...PERSON_FIELDS("customer"),
  ...PERSON_FIELDS("provider"),
]

type PersonRecord = {
  first_name: string | null
  last_name: string | null
  metadata: Record<string, unknown> | null
  created_at?: string | Date
} | null

type MessageRecord = {
  id: string
  type: MessageType
  body: string
  sender_role: Role
  recipient_role: Role
  read_at: string | Date | null
  created_at: string | Date
}

type TransactionRecord = {
  id: string
  state: TransactionState
  customer_id: string
  provider_id: string
  listing_id: string
  created_at: string | Date
  updated_at: string | Date
  booking?: {
    check_in: string | Date
    check_out: string | Date
    guests: number
    status: string
  } | null
  messages?: (MessageRecord | null)[]
  listing?: {
    id: string
    city: string | null
    province: string | null
    photos: ListingPhoto[] | null
    product?: { title: string; handle: string; status: string } | null
  } | null
  customer?: PersonRecord
  provider?: PersonRecord
}

export type InboxMessage = {
  id: string
  type: MessageType
  body: string
  // Sent by the viewer
  mine: boolean
  read_at: string | null
  created_at: string
}

export type InboxConversation = {
  id: string
  state: TransactionState
  // The viewer's side of the deal
  role: InboxRole
  // The other side
  person: StayHost
  stay: {
    id: string
    title: string
    // Null once the listing is no longer published: no link to its page
    handle: string | null
    thumbnail: string | null
    location: string
  }
  // Dates are "YYYY-MM-DD"; null while the transaction is an inquiry
  booking: {
    check_in: string
    check_out: string
    guests: number
    status: string
  } | null
  last_message: InboxMessage | null
  // Messages sent to the viewer that they haven't read
  unread: number
  // When the last message was sent, or the transaction started
  last_activity_at: string
}

export type InboxThread = InboxConversation & { messages: InboxMessage[] }

const iso = (value: string | Date) => new Date(value).toISOString()

// A date column comes back as "YYYY-MM-DD" or as a Date at UTC midnight
const day = (value: string | Date) =>
  typeof value === "string" ? value.slice(0, 10) : value.toISOString().slice(0, 10)

const toMessage = (m: MessageRecord, role: InboxRole): InboxMessage => ({
  id: m.id,
  type: m.type,
  body: m.body,
  mine: m.sender_role === role,
  read_at: m.read_at ? iso(m.read_at) : null,
  created_at: iso(m.created_at),
})

const toThread = (t: TransactionRecord, role: InboxRole): InboxThread => {
  const messages = (t.messages ?? [])
    .filter((m): m is MessageRecord => !!m)
    .sort((a, b) => iso(a.created_at).localeCompare(iso(b.created_at)))
    .map((m) => toMessage(m, role))
  const other = role === "customer" ? t.provider : t.customer
  const last = messages[messages.length - 1] ?? null
  const product = t.listing?.product
  const photos = t.listing?.photos ?? []

  return {
    id: t.id,
    state: t.state,
    role,
    person: publicHost(other ?? null) ?? {
      name: role === "customer" ? "Host" : "Guest",
      first_name: role === "customer" ? "Host" : "Guest",
      initials: "?",
      avatar_url: null,
      member_since: null,
    },
    stay: {
      id: t.listing_id,
      title: product?.title ?? "Stay no longer listed",
      handle: product?.status === "published" ? product.handle : null,
      thumbnail: photos[0]?.url ?? null,
      location: [t.listing?.city, t.listing?.province]
        .filter(Boolean)
        .join(", "),
    },
    booking: t.booking
      ? {
          check_in: day(t.booking.check_in),
          check_out: day(t.booking.check_out),
          guests: t.booking.guests,
          status: t.booking.status,
        }
      : null,
    last_message: last,
    unread: messages.filter((m) => !m.mine && !m.read_at).length,
    last_activity_at: last?.created_at ?? iso(t.created_at),
    messages,
  }
}

const loadTransactions = async (
  scope: MedusaContainer,
  filters: Record<string, unknown>
) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "transaction",
    fields: TRANSACTION_FIELDS,
    filters,
  })
  return data as unknown as TransactionRecord[]
}

// The customer's conversations on one side, the latest activity first
export const listInbox = async (
  scope: MedusaContainer,
  customerId: string,
  role: InboxRole
): Promise<InboxConversation[]> => {
  const records = await loadTransactions(
    scope,
    role === "customer" ? { customer_id: customerId } : { provider_id: customerId }
  )

  return records
    .map((record) => {
      const { messages: _messages, ...conversation } = toThread(record, role)
      return conversation
    })
    .sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at))
}

// One conversation with every message, for its guest or its host; 404 for
// anyone else
export const getThread = async (
  scope: MedusaContainer,
  id: string,
  customerId: string
): Promise<InboxThread> => {
  const [record] = await loadTransactions(scope, { id })
  const role: InboxRole | null =
    record?.customer_id === customerId
      ? "customer"
      : record?.provider_id === customerId
        ? "provider"
        : null

  if (!record || !role) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Transaction with id: ${id} was not found`
    )
  }

  return toThread(record, role)
}

// Unread messages sent to the customer, as guest and as host: the dot on
// the inbox icons
export const countUnread = async (
  scope: MedusaContainer,
  customerId: string
): Promise<Record<InboxRole, number>> => {
  const service: TransactionModuleService = scope.resolve(TRANSACTION_MODULE)

  const unreadAs = async (role: InboxRole) => {
    const transactions = await service.listTransactions(
      role === "customer" ? { customer_id: customerId } : { provider_id: customerId },
      { select: ["id"] }
    )
    if (!transactions.length) {
      return 0
    }
    const [, count] = await service.listAndCountMessages(
      {
        transaction_id: transactions.map((t) => t.id),
        recipient_role: role,
        read_at: null,
      },
      { select: ["id"], take: 1 }
    )
    return count
  }

  const [customer, provider] = await Promise.all([
    unreadAs("customer"),
    unreadAs("provider"),
  ])
  return { customer, provider }
}
