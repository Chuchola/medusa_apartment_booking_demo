import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getStay } from "@lib/data/stays"
import { getSiteOrigin, STORE_NAME } from "@lib/util/site"
import StayPage from "@modules/stays/templates/stay-page"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

export const revalidate = 30

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode, handle } = await props.params
  const stay = await getStay(handle)

  if (!stay) {
    notFound()
  }

  const origin = await getSiteOrigin()
  const url = `${origin}/${countryCode}/stays/${stay.handle}`
  const place = [stay.city, stay.province].filter(Boolean).join(", ")
  const title = `${stay.title}${place ? `, ${place}` : ""} | ${STORE_NAME}`
  const description = stay.description.slice(0, 160) || stay.title

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: stay.photos.slice(0, 1) },
  }
}

// A published stay (design/05_stay_detail_page)
export default async function StayDetailPage(props: Props) {
  const { handle } = await props.params
  const stay = await getStay(handle)

  if (!stay) {
    notFound()
  }

  return <StayPage stay={stay} />
}
