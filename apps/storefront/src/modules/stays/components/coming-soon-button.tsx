"use client"

import { useState } from "react"

import Icon, { type IconName } from "@modules/layout/components/icon"

// Placeholder for an action that isn't built yet: says so instead of acting
export default function ComingSoonButton({
  label,
  icon,
  className,
  soon = "Coming soon",
  "data-testid": dataTestId,
}: {
  label: string
  icon?: IconName
  className: string
  soon?: string
  "data-testid"?: string
}) {
  const [clicked, setClicked] = useState(false)

  return (
    <button
      type="button"
      className={className}
      onClick={() => setClicked(true)}
      data-testid={dataTestId}
    >
      {icon && <Icon name={icon} className="w-5 h-5" strokeWidth={1.75} />}
      <span aria-live="polite">{clicked ? soon : label}</span>
    </button>
  )
}
