"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import type { Person } from "@modules/layout/lib/person"

// Fire after changing what the header shows (name, photo) without a navigation
export const SESSION_CHANGED_EVENT = "bookiland:session-changed"

export const announceSessionChange = () =>
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT))

// The signed-in traveler for the header: undefined while unknown, null for a guest.
// Asked again after every navigation, since log in and log out end with a redirect,
// and on SESSION_CHANGED_EVENT.
export default function useSessionPerson() {
  const pathname = usePathname()
  const [person, setPerson] = useState<Person | null | undefined>(undefined)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1)
    window.addEventListener(SESSION_CHANGED_EVENT, bump)
    return () => window.removeEventListener(SESSION_CHANGED_EVENT, bump)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { person: null }))
      .then((data: { person: Person | null }) => setPerson(data.person))
      .catch((err) => {
        if (err?.name !== "AbortError") setPerson(null)
      })

    return () => controller.abort()
  }, [pathname, version])

  return person
}
