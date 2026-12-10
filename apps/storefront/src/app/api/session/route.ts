import { NextResponse } from "next/server"

import { retrieveCustomer } from "@lib/data/customer"
import { countUnreadMessages } from "@lib/data/inbox"
import { toPerson } from "@modules/layout/lib/person"

// Who is signed in, for the site header. Static pages render the header without cookies,
// so the header asks here from the browser.
export const dynamic = "force-dynamic"

export async function GET() {
  const customer = await retrieveCustomer().catch(() => null)
  const person = customer
    ? { ...toPerson(customer), unreadMessages: await countUnreadMessages() }
    : null

  return NextResponse.json(
    { person },
    { headers: { "Cache-Control": "private, no-store" } }
  )
}
