import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { retrieveListing } from "@lib/data/listings"
import { ROUTES } from "@modules/layout/site-map"
import ListingWizard from "@modules/listings/templates/listing-wizard"

export const metadata: Metadata = {
  title: "Post a new listing",
  description: "Describe your cabin, set a price and add photos.",
  robots: { index: false },
}

// The listing wizard. Any signed-in user can host; ?id= resumes a draft
export default async function NewListingPage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ id?: string }>
}) {
  const { countryCode } = await props.params
  const { id } = await props.searchParams

  const customer = await retrieveCustomer().catch(() => null)
  if (!customer) {
    redirect(`/${countryCode}${ROUTES.signIn}`)
  }

  const listing = id ? await retrieveListing(id) : null
  if (id && !listing) {
    notFound()
  }

  return <ListingWizard key={listing?.id ?? "new"} listing={listing} />
}
