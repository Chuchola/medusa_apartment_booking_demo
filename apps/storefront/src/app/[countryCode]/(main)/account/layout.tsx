import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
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

  return (
    <AccountLayout customer={customer}>
      {props.dashboard}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}
