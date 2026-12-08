"use client"

import { useParams, usePathname } from "next/navigation"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

type NavLinkProps = {
  href: string
  className?: string
  children: React.ReactNode
  [x: string]: unknown
}

// Localized link that marks itself aria-current="page" when its path is the current one
export default function NavLink({ href, className, children, ...props }: NavLinkProps) {
  const pathname = usePathname()
  const { countryCode } = useParams()
  const path = href.split(/[?#]/)[0]
  const isAnchor = href.includes("#")
  const target = `/${countryCode}${path === "/" ? "" : path}`
  const isCurrent = !isAnchor && pathname === target

  return (
    <LocalizedClientLink
      href={href}
      className={className}
      aria-current={isCurrent ? "page" : undefined}
      {...props}
    >
      {children}
    </LocalizedClientLink>
  )
}
