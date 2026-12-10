import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { countUnreadMessages } from "@lib/data/inbox"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"
import { ROUTES } from "@modules/layout/site-map"

export default async function AccountPageLayout(props: {
  dashboard?: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const customer = await retrieveCustomer().catch(() => null)

  // Log in and sign up live on their own pages (/login, /signup)
  if (!customer) {
    redirect(`/${countryCode}${ROUTES.signIn}`)
  }

  const unreadMessages = await countUnreadMessages()

  return (
    <AccountLayout customer={customer} unreadMessages={unreadMessages}>
      {props.dashboard}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}
