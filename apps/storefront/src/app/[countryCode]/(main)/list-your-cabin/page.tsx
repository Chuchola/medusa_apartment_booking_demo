import { Metadata } from "next"

import { retrieveCustomer } from "@lib/data/customer"
import HostingTemplate from "@modules/hosting/templates"

export const metadata: Metadata = {
  title: "List your cabin",
  description:
    "Host your cabin, A-frame or glamping on bookiland: estimate your earnings, see how hosting works and what we cover.",
}

export default async function ListYourCabinPage() {
  const customer = await retrieveCustomer().catch(() => null)

  return <HostingTemplate signedIn={!!customer} />
}
