import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import AccountSettings from "@modules/account/templates/account-settings"

export const metadata: Metadata = {
  title: "Account settings",
  description: "Your name, email, phone, password and payment methods.",
}

export default async function AccountSettingsPage() {
  const customer = await retrieveCustomer()

  if (!customer) {
    notFound()
  }

  return <AccountSettings customer={customer} />
}
