import { Metadata } from "next"
import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { AuthPage } from "@modules/account/components/auth-card"
import SignUpForm from "@modules/account/components/sign-up-form"

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your bookiland profile.",
}

export default async function SignupPage(props: {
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
      <SignUpForm />
    </AuthPage>
  )
}
