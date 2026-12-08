import { redirect } from "next/navigation"

import { ROUTES } from "@modules/layout/site-map"

// Contact options live in the Help Center; keep /contact working for old links
export default async function ContactPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  redirect(`/${countryCode}${ROUTES.contact}`)
}
