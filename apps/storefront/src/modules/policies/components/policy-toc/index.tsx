"use client"

import { useEffect, useState } from "react"

// "On this page" list that marks the section being read (policyToc + policyScript in policy.pug).
// Inside the phone <details>, choosing a section closes the list.

type Props = { sections: { id: string; title: string }[] }

export default function PolicyToc({ sections }: Props) {
  const [current, setCurrent] = useState(sections[0]?.id)

  useEffect(() => {
    // The current section: the last one whose top has passed a line under the sticky header
    const update = () => {
      let next = sections[0]?.id
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= 140) next = s.id
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      if (atBottom) next = sections[sections.length - 1]?.id
      setCurrent(next)
    }
    window.addEventListener("scroll", update, { passive: true })
    update()
    return () => window.removeEventListener("scroll", update)
  }, [sections])

  return (
    <ul className="flex flex-col">
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            aria-current={current === s.id ? "true" : "false"}
            onClick={(e) => {
              const details = e.currentTarget.closest("details")
              if (details) details.open = false
            }}
            className="block py-gutter-xs pl-gutter-md -ml-px border-l-2 border-transparent text-body-sm text-on-surface-variant hover:text-primary aria-[current=true]:border-primary aria-[current=true]:text-primary aria-[current=true]:font-medium"
          >
            {s.title}
          </a>
        </li>
      ))}
    </ul>
  )
}
