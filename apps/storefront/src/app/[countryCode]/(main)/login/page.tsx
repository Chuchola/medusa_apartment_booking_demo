import { Metadata } from "next"
import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { AuthPage } from "@modules/account/components/auth-card"
import SignInForm from "@modules/account/components/sign-in-form"

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your bookiland account.",
}

export default async function LoginPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const customer = await retrieveCustomer().catch(() => null)

  // Signed-in customers have nothing to do here; this also finishes a successful
  // log in or sign up, whose action refreshes the page
  if (customer) {
    redirect(`/${countryCode}`)
  }

  return (
    <AuthPage>
      <SignInForm />
    </AuthPage>
  )
}
