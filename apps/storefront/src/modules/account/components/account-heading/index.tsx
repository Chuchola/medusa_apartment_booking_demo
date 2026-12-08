"use client"

import { useParams, usePathname } from "next/navigation"

import { ACCOUNT_PAGES, EYEBROW } from "@modules/layout/site-map"

// Eyebrow, title and lead above the account grid, for the pages listed in ACCOUNT_PAGES
export default function AccountHeading() {
  const pathname = usePathname()
  const { countryCode } = useParams()
  const page = ACCOUNT_PAGES[pathname.replace(`/${countryCode}`, "")]

  if (!page) return null

  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className={EYEBROW}>{page.eyebrow ?? "Your account"}</span>
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">
        {page.title}
      </h1>
      <p className="text-body-md text-on-surface-variant text-pretty">
        {page.text}
      </p>
    </div>
  )
}
