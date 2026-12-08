"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

type HeaderDropdownProps = {
  summary: React.ReactNode
  summaryClassName: string
  summaryLabel: string
  children: React.ReactNode
}

// The design's <details> dropdown, closed again on navigation, outside click and Escape
export default function HeaderDropdown({
  summary,
  summaryClassName,
  summaryLabel,
  children,
}: HeaderDropdownProps) {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    ref.current?.removeAttribute("open")
  }, [pathname])

  useEffect(() => {
    const close = (event: Event) => {
      const el = ref.current
      if (!el?.open) {
        return
      }
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") {
          el.removeAttribute("open")
          el.querySelector("summary")?.focus()
        }
        return
      }
      if (!el.contains(event.target as Node)) {
        el.removeAttribute("open")
      }
    }

    document.addEventListener("click", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("click", close)
      document.removeEventListener("keydown", close)
    }
  }, [])

  return (
    <details ref={ref} className="relative">
      <summary
        className={`list-none [&::-webkit-details-marker]:hidden cursor-pointer ${summaryClassName}`}
        aria-label={summaryLabel}
      >
        {summary}
      </summary>
      {children}
    </details>
  )
}
