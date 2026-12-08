import Image from "next/image"

import type { Person } from "@modules/layout/lib/person"

// Profile photo, or initials on the brand tint without one (+avatar in design/pug/components/persona.pug)
export default function Avatar({
  person,
  className,
  textClassName = "text-label-md",
}: {
  person: Pick<Person, "name" | "initials" | "avatarUrl">
  className: string
  textClassName?: string
}) {
  if (person.avatarUrl) {
    return (
      <Image
        src={person.avatarUrl}
        alt={person.name}
        width={160}
        height={160}
        className={`rounded-full object-cover bg-surface-container border border-outline-variant shrink-0 ${className}`}
      />
    )
  }

  return (
    <span
      role="img"
      aria-label={person.name}
      className={`rounded-full bg-primary-subtle text-primary border border-outline-variant shrink-0 inline-flex items-center justify-center ${textClassName} ${className}`}
    >
      {person.initials}
    </span>
  )
}
