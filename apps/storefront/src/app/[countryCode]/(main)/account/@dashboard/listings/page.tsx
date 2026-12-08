import { Metadata } from "next"

import { listListings } from "@lib/data/listings"
import YourListings from "@modules/listings/templates/your-listings"

export const metadata: Metadata = {
  title: "Your listings",
  description: "Your cabins, where each one stands and quick actions for every listing.",
  robots: { index: false },
}

// "Your listings" (design page 17); the account layout signs the user in first
export default async function YourListingsPage() {
  const listings = await listListings()

  return <YourListings listings={listings} />
}
