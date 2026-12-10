import { Metadata } from "next"
import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import {
  countUnreadByRole,
  listConversations,
  retrieveConversation,
  type InboxRole,
} from "@lib/data/inbox"
import { inboxHref } from "@modules/inbox/data"
import Inbox from "@modules/inbox/templates/inbox"
import { toPerson } from "@modules/layout/lib/person"

export const metadata: Metadata = {
  title: "Inbox",
  description: "Messages with hosts and guests about stays, requests and bookings.",
  robots: { index: false },
}

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ role?: string; t?: string }>
}

// Inbox (design pages 12 and 13): ?role=provider shows sales, ?t=<id> opens a
// conversation. The account layout signs the user in first.
export default async function InboxPage(props: Props) {
  const params = await props.searchParams
  const customer = await retrieveCustomer().catch(() => null)
  const hosting = customer ? toPerson(customer).isHost : false
  const unread = await countUnreadByRole()
  // Without ?role, the tab with something unread (Orders when both have):
  // the header's dot leads there
  const asked =
    params.role === "provider" || params.role === "customer"
      ? params.role
      : unread.customer === 0 && unread.provider > 0
        ? "provider"
        : "customer"
  const role: InboxRole = asked === "provider" && hosting ? "provider" : "customer"

  // A host's pick goes into the address: opening the conversation reads it,
  // and the reload that follows must not switch to the other tab
  if (hosting && params.role !== role) {
    const { countryCode } = await props.params
    redirect(`/${countryCode}${inboxHref(role, params.t)}`)
  }

  const conversations = await listConversations(role)
  const picked = conversations.find((c) => c.id === params.t)
  const selectedId = picked?.id ?? conversations[0]?.id
  const thread = selectedId ? await retrieveConversation(selectedId) : null

  return (
    <Inbox
      role={role}
      hosting={hosting}
      unread={unread}
      conversations={conversations}
      thread={thread}
      opened={!!picked}
    />
  )
}
