"use client"

import { useParams } from "next/navigation"

import { signout } from "@lib/data/customer"

type SignOutButtonProps = {
  className?: string
  children: React.ReactNode
}

export default function SignOutButton({ className, children }: SignOutButtonProps) {
  const { countryCode } = useParams() as { countryCode: string }

  return (
    <button
      type="button"
      className={className}
      onClick={() => signout(countryCode)}
      data-testid="nav-logout-button"
    >
      {children}
    </button>
  )
}
