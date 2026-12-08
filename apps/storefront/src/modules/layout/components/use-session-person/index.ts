"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import type { Person } from "@modules/layout/lib/person"

// The signed-in traveler for the header: undefined while unknown, null for a guest.
// Asked again after every navigation, since log in and log out end with a redirect.
export default function useSessionPerson() {
  const pathname = usePathname()
  const [person, setPerson] = useState<Person | null | undefined>(undefined)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { person: null }))
      .then((data: { person: Person | null }) => setPerson(data.person))
      .catch((err) => {
        if (err?.name !== "AbortError") setPerson(null)
      })

    return () => controller.abort()
  }, [pathname])

  return person
}
