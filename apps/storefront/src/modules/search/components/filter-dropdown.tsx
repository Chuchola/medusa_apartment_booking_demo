"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import Icon from "@modules/layout/components/icon"
import { CHIP } from "@modules/layout/site-map"

type Props = {
  label: string
  // What the button shows when the filter is set, e.g. "Up to $300" or "3"
  value?: string
  active: boolean
  // Panel footer action; hidden when the filter isn't set
  onClear?: () => void
  // Called when the panel closes (to commit a pending value)
  onClose?: () => void
  panelClassName?: string
  children: ReactNode
}

// A filter chip that opens a panel below it. Closes on a click outside, on
// Escape (focus goes back to the chip) and from "Done".
export default function FilterDropdown({
  label,
  value,
  active,
  onClear,
  onClose,
  panelClassName = "w-72",
  children,
}: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()

  // The latest onClose, so the listeners below are added once per opening
  const closed = useRef(onClose)
  useEffect(() => {
    closed.current = onClose
  }, [onClose])

  const close = (refocus = false) => {
    setOpen(false)
    closed.current?.()
    if (refocus) button.current?.focus()
  }

  // Keep the panel on screen: on narrow screens it shifts left (16px margin)
  useLayoutEffect(() => {
    const element = panel.current
    if (!open || !element) return
    element.style.left = ""
    const rect = element.getBoundingClientRect()
    // clientWidth: on phones innerWidth grows with the overflow being fixed
    const overflow = rect.right - (document.documentElement.clientWidth - 16)
    if (overflow > 0) {
      element.style.left = `${-Math.min(overflow, rect.left - 16)}px`
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false)
        closed.current?.()
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        closed.current?.()
        button.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close() : setOpen(true))}
        className={`${CHIP.base} min-h-10 ${active ? CHIP.on : CHIP.off}`}
      >
        <span>{label}</span>
        {value && (
          <span
            className={`tabular-nums ${active ? "text-on-primary" : "text-on-surface-variant"}`}
          >
            · {value}
          </span>
        )}
        <Icon
          name="chevronDown"
          className={`w-4 h-4 transition-transform duration-state-change ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        ref={panel}
        id={panelId}
        role="dialog"
        aria-label={label}
        hidden={!open}
        className={`absolute left-0 top-full mt-gutter-sm z-30 max-w-[calc(100vw-2rem)] rounded-md bg-surface-lowest border border-outline-variant shadow-lg ${panelClassName}`}
      >
        <div className="p-gutter-md">{children}</div>
        <div className="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm border-t border-outline-variant">
          {onClear && active ? (
            <button
              type="button"
              onClick={onClear}
              className="text-label-md text-primary hover:underline min-h-9"
            >
              Clear
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => close(true)}
            className="inline-flex items-center min-h-9 px-gutter-md rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-hover"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
