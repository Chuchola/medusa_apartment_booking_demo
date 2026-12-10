"use server"

import { sdk } from "@lib/config"

import { getAuthHeaders } from "./cookies"
import type { StayHost } from "./stays"

// The inbox as /store/transactions returns it (apps/backend/src/api/utils/transactions.ts):
// each conversation is a transaction between a guest and a host about one listing

export type InboxRole = "customer" | "provider"

export type TransactionState =
  | "inquiry"
  | "requested"
  | "accepted"
  | "closed"
  | "declined"
  | "expired"
  | "cancelled"
  | "completed"

export type InboxMessage = {
  id: string
  // text: written by a person; system: an event ("Request sent")
  type: "text" | "system"
  body: string
  // Sent by the viewer
  mine: boolean
  read_at: string | null
  created_at: string
}

export type InboxConversation = {
  id: string
  state: TransactionState
  // The viewer's side: guest (customer) or host (provider)
  role: InboxRole
  // The other side, by first name and last initial
  person: StayHost
  stay: {
    id: string
    title: string
    // Null once the listing is no longer published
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
  unread: number
  last_activity_at: string
}

export type InboxThread = InboxConversation & { messages: InboxMessage[] }

export type InboxResult =
  | { transaction: InboxThread; error?: never }
  | { transaction?: never; error: string }

const errorText = (error: unknown) =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Try again."

const post = async (
  path: string,
  body: Record<string, unknown>
): Promise<InboxResult> => {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) {
    return { error: "Log in to send messages." }
  }

  try {
    const { transaction } = await sdk.client.fetch<{
      transaction: InboxThread
    }>(path, { method: "POST", body, headers })
    return { transaction }
  } catch (error) {
    return { error: errorText(error) }
  }
}

// The signed-in user's conversations on one side, the latest first
export async function listConversations(
  role: InboxRole
): Promise<InboxConversation[]> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return []

  return sdk.client
    .fetch<{ transactions: InboxConversation[] }>("/store/transactions", {
      method: "GET",
      query: { role },
      headers,
      cache: "no-store",
    })
    .then(({ transactions }) => transactions)
}

// One conversation with its messages; null if it isn't the user's
export async function retrieveConversation(
  id: string
): Promise<InboxThread | null> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return null

  return sdk.client
    .fetch<{ transaction: InboxThread }>(`/store/transactions/${id}`, {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .then(({ transaction }) => transaction)
    .catch(() => null)
}

// A guest writes to the host of a stay: starts an inquiry, or adds to the
// open one about this stay
export async function messageHost(
  listingId: string,
  body: string
): Promise<InboxResult> {
  return post("/store/transactions", { listing_id: listingId, body })
}

// The guest or the host writes in a conversation
export async function sendMessage(
  id: string,
  body: string
): Promise<InboxResult> {
  return post(`/store/transactions/${id}/messages`, { body })
}

// The viewer opened a conversation: what was sent to them is read
export async function markConversationRead(id: string): Promise<InboxResult> {
  return post(`/store/transactions/${id}/read`, {})
}

// Messages the signed-in user hasn't read, as guest (customer) and as host
// (provider). Zeros when signed out or on any failure.
export async function countUnreadByRole(): Promise<Record<InboxRole, number>> {
  const none = { customer: 0, provider: 0 }
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return none

  return sdk.client
    .fetch<{ unread: Record<InboxRole, number> }>("/store/transactions/unread", {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .then(({ unread }) => unread)
    .catch(() => none)
}

// Both sides together: the dot on the inbox icons
export async function countUnreadMessages(): Promise<number> {
  const unread = await countUnreadByRole()
  return unread.customer + unread.provider
}
