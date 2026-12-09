"use client"

import { useRef } from "react"

import Icon from "@modules/layout/components/icon"
import { BTN } from "@modules/layout/site-map"

// Photo grid (+stayGallery): the cover large, up to three more beside it, and
// "Show all photos" opening every photo in a dialog
export default function StayGallery({
  photos,
  title,
}: {
  photos: string[]
  title: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const shown = photos.slice(0, photos.length >= 4 ? 4 : photos.length >= 3 ? 3 : 1)
  const alt = (i: number) => `${title}, photo ${i + 1} of ${photos.length}`

  if (!photos.length) {
    return (
      <section
        aria-label="Photos"
        className="flex items-center justify-center rounded-lg bg-surface-container text-on-surface-variant aspect-[4/3] md:aspect-auto md:h-[460px]"
      >
        <Icon name="camera" className="w-10 h-10" strokeWidth={1.5} />
      </section>
    )
  }

  // Grid cells for 1, 3 or 4 photos, matching the design's 4-photo layout
  const cell = (i: number) => {
    if (shown.length === 1) return "aspect-[4/3] md:aspect-auto md:col-span-4 md:row-span-2"
    if (i === 0) return "aspect-[4/3] md:aspect-auto md:col-span-2 md:row-span-2"
    if (shown.length === 3) return "hidden md:block md:col-span-2"
    return `hidden md:block ${i === 3 ? "md:col-span-2" : ""}`
  }

  return (
    <>
      <section
        aria-label="Photos"
        className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-gutter-sm rounded-lg overflow-hidden md:h-[460px]"
      >
        {shown.map((src, i) => (
          <div key={src} className={`bg-surface-container overflow-hidden ${cell(i)}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt(i)}
              loading={i === 0 ? "eager" : "lazy"}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => dialog.current?.showModal()}
            className="absolute bottom-gutter-md right-gutter-md inline-flex items-center gap-gutter-sm min-h-10 px-gutter-lg rounded-full bg-surface-lowest border border-outline-variant shadow-sm text-label-lg hover:bg-surface-low"
            data-testid="show-all-photos"
          >
            <Icon name="viewGrid" className="w-4 h-4" strokeWidth={1.75} />
            <span>Show all {photos.length} photos</span>
          </button>
        )}
      </section>

      <dialog
        ref={dialog}
        aria-label={`${title} photos`}
        className="w-full max-w-4xl max-h-[90vh] m-auto rounded-lg bg-surface-lowest p-0 backdrop:bg-on-surface/60"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md bg-surface-lowest border-b border-outline-variant">
          <h2 className="text-title-md text-on-surface">
            {photos.length} photos
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close photos"
            className={BTN.icon}
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
        <ul className="flex flex-col gap-gutter-md p-gutter-lg">
          {photos.map((src, i) => (
            <li key={src} className="rounded overflow-hidden bg-surface-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt(i)} loading="lazy" className="w-full h-auto" />
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}
