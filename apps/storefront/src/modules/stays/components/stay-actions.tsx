"use client"

import { useState } from "react"

import Icon from "@modules/layout/components/icon"
import { BTN } from "@modules/layout/site-map"

import ComingSoonButton from "./coming-soon-button"

// Share copies the page link; saving stays is not built yet
export default function StayActions({ title }: { title: string }) {
  const [shared, setShared] = useState(false)

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 2500)
    } catch {
      // Share sheet dismissed or clipboard denied: nothing to report
    }
  }

  return (
    <div className="flex items-center gap-gutter-sm">
      <button
        type="button"
        onClick={share}
        className={BTN.ghost}
        data-testid="share-stay"
      >
        <Icon name="share" className="w-5 h-5" strokeWidth={1.75} />
        <span aria-live="polite">{shared ? "Link copied" : "Share"}</span>
      </button>
      <ComingSoonButton
        label="Save"
        icon="heart"
        soon="Saving soon"
        className={BTN.ghost}
        data-testid="save-stay"
      />
    </div>
  )
}
