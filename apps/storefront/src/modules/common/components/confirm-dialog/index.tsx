"use client"

import { Dialog, DialogPanel, DialogTitle, Description } from "@headlessui/react"
import type { ReactNode } from "react"

import { BTN } from "@modules/layout/site-map"

type ConfirmDialogProps = {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  busy?: boolean
  // Red confirm button, for actions that can't be undone
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
  "data-testid"?: string
}

// A modal "are you sure" step: Escape, the backdrop and the cancel button
// all dismiss it; focus is trapped while it is open
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  busy = false,
  danger = false,
  onConfirm,
  onCancel,
  "data-testid": dataTestId,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={() => !busy && onCancel()} className="relative z-[75]">
      <div className="fixed inset-0 bg-on-surface/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-gutter-md">
        <DialogPanel
          data-testid={dataTestId}
          className="w-full max-w-md rounded-md bg-surface-lowest border border-outline-variant shadow-xl p-gutter-xl flex flex-col gap-gutter-md"
        >
          <DialogTitle className="text-title-lg text-on-surface">{title}</DialogTitle>
          <Description as="div" className="text-body-md text-on-surface-variant text-pretty">
            {children}
          </Description>
          <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-sm">
            <button type="button" onClick={onCancel} disabled={busy} className={BTN.ghost}>
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              aria-busy={busy}
              className={
                danger ? `${BTN.primary} !bg-error hover:!bg-error-on-container` : BTN.primary
              }
            >
              {confirmLabel}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
