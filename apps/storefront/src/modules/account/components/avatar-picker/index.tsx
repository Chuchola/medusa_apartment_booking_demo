"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"

import {
  removeCustomerAvatar,
  updateCustomerAvatar,
  type SettingsFormState,
} from "@lib/data/customer"
import { FormAlert } from "@modules/common/components/form"
import Avatar from "@modules/layout/components/avatar"
import Icon from "@modules/layout/components/icon"
import { announceSessionChange } from "@modules/layout/components/use-session-person"
import type { Person } from "@modules/layout/lib/person"
import { BTN } from "@modules/layout/site-map"

const SIZE = 512
const MAX_SOURCE_BYTES = 15 * 1024 * 1024

// Crops the middle square and scales it to 512px as JPEG. Re-encoding also drops
// EXIF data such as the GPS position phones write into photos.
async function toSquareJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = Math.min(SIZE, side)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("no canvas")
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height
  )
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("encode"))),
      "image/jpeg",
      0.9
    )
  )
}

// Profile photo with "Change photo" and "Remove" (settingsIdentity in design/pug/components/account/settings.pug)
export default function AvatarPicker({
  person,
  meta,
}: {
  person: Person
  meta: string
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<SettingsFormState>(null)
  const [savedText, setSavedText] = useState("Photo updated")
  const [pending, startTransition] = useTransition()

  const finish = (state: SettingsFormState, text: string) => {
    setSavedText(text)
    setResult(state)
    if (state?.state === "success") {
      announceSessionChange()
      router.refresh()
    }
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setResult(null)

    if (!file.type.startsWith("image/")) {
      setResult({ state: "error", error: "Choose an image file." })
      return
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setResult({ state: "error", error: "Choose a photo under 15 MB." })
      return
    }

    let photo: Blob
    try {
      photo = await toSquareJpeg(file)
    } catch {
      setResult({
        state: "error",
        error: "This photo can't be read. Try a JPEG or PNG.",
      })
      return
    }

    const url = URL.createObjectURL(photo)
    setPreview(url)

    const formData = new FormData()
    formData.append("photo", photo, "avatar.jpg")
    startTransition(async () => {
      const state = await updateCustomerAvatar(formData)
      finish(state, "Photo updated")
      setPreview(null)
      URL.revokeObjectURL(url)
    })
  }

  const onRemove = () => {
    setResult(null)
    startTransition(async () =>
      finish(await removeCustomerAvatar(), "Photo removed")
    )
  }

  const shown = preview ? { ...person, avatarUrl: preview } : person
  const label = pending
    ? "Saving photo"
    : person.avatarUrl
      ? "Change photo"
      : "Add a photo"

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-lg min-w-0">
          <div className={`relative ${pending ? "opacity-60" : ""}`}>
            <Avatar person={shown} className="w-20 h-20" textClassName="text-headline-md" />
          </div>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <h2 className="text-headline-md text-on-surface break-words">
              {person.name}
            </h2>
            <p className="text-body-sm text-on-surface-variant">{meta}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-gutter-xs shrink-0">
          {person.avatarUrl && (
            <button
              type="button"
              onClick={onRemove}
              disabled={pending}
              className={`${BTN.ghost} text-error disabled:opacity-50`}
            >
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={pending}
            aria-busy={pending}
            className={BTN.secondary}
          >
            <Icon name="camera" className="w-5 h-5" strokeWidth={1.75} />
            <span>{label}</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-label="Profile photo"
            data-testid="avatar-input"
            onChange={(e) => {
              onFile(e.currentTarget.files?.[0])
              e.currentTarget.value = ""
            }}
          />
        </div>
      </div>
      {result?.state === "error" && (
        <FormAlert tone="error" title="Photo not saved">
          {result.error}
        </FormAlert>
      )}
      {result?.state === "success" && !pending && (
        <p
          role="status"
          className="inline-flex items-center gap-gutter-xs text-label-lg text-success"
        >
          <Icon name="checkCircle" className="w-5 h-5" />
          <span>{savedText}</span>
        </p>
      )}
    </div>
  )
}
