"use client"

import { useEffect, useRef } from "react"
import type { SlideData } from "photoswipe"
import PhotoSwipeLightbox from "photoswipe/lightbox"
import "photoswipe/style.css"

import Icon from "@modules/layout/components/icon"

// Fallback size for a photo PhotoSwipe has not loaded yet; the slide is
// resized to the real one once the image arrives
const DEFAULT_SIZE = { width: 1600, height: 1200 }

// Photo grid (+stayGallery): the cover large, up to three more beside it.
// A photo or "Show all photos" opens every photo in a PhotoSwipe lightbox.
export default function StayGallery({
  photos,
  title,
}: {
  photos: string[]
  title: string
}) {
  const lightbox = useRef<PhotoSwipeLightbox | null>(null)
  const thumbs = useRef<(HTMLImageElement | null)[]>([])
  // Natural sizes of photos already loaded, by URL
  const sizes = useRef(new Map<string, { width: number; height: number }>())

  const shown = photos.slice(0, photos.length >= 4 ? 4 : photos.length >= 3 ? 3 : 1)
  const alt = (i: number) => `${title}, photo ${i + 1} of ${photos.length}`

  useEffect(() => {
    const box = new PhotoSwipeLightbox({
      pswpModule: () => import("photoswipe"),
      bgOpacity: 0.92,
      showHideAnimationType: "zoom",
      closeTitle: "Close photos",
      arrowPrevTitle: "Previous photo",
      arrowNextTitle: "Next photo",
      zoomTitle: "Zoom photo",
    })

    // Photos come without dimensions: once one loads, fit its slide to the
    // real size and remember it for the next open
    box.on("loadComplete", ({ content, slide }) => {
      const img = content.element
      if (!(img instanceof HTMLImageElement) || !img.naturalWidth) return
      const size = { width: img.naturalWidth, height: img.naturalHeight }
      if (typeof content.data.src === "string") sizes.current.set(content.data.src, size)
      if (content.width === size.width && content.height === size.height) return
      Object.assign(content, size)
      Object.assign(content.data, size)
      Object.assign(slide, size)
      slide.resize()
    })

    box.init()
    lightbox.current = box
    return () => {
      box.destroy()
      lightbox.current = null
    }
  }, [])

  const open = (index: number) => {
    const items: SlideData[] = photos.map((src, i) => {
      const thumb = thumbs.current[i] ?? undefined
      const size =
        sizes.current.get(src) ??
        (thumb?.naturalWidth
          ? { width: thumb.naturalWidth, height: thumb.naturalHeight }
          : DEFAULT_SIZE)
      return { src, alt: alt(i), msrc: thumb ? src : undefined, element: thumb, thumbCropped: true, ...size }
    })
    lightbox.current?.loadAndOpen(index, items)
  }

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
    <section
      aria-label="Photos"
      className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-gutter-sm rounded-lg overflow-hidden md:h-[460px]"
    >
      {shown.map((src, i) => (
        <button
          key={src}
          type="button"
          onClick={() => open(i)}
          aria-label={`Open ${alt(i)}`}
          className={`block bg-surface-container overflow-hidden cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${cell(i)}`}
          data-testid="stay-photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={(el) => {
              thumbs.current[i] = el
            }}
            src={src}
            alt={alt(i)}
            loading={i === 0 ? "eager" : "lazy"}
            className="w-full h-full object-cover transition-opacity hover:opacity-90"
          />
        </button>
      ))}
      {photos.length > 1 && (
        <button
          type="button"
          onClick={() => open(0)}
          className="absolute bottom-gutter-md right-gutter-md inline-flex items-center gap-gutter-sm min-h-10 px-gutter-lg rounded-full bg-surface-lowest border border-outline-variant shadow-sm text-label-lg hover:bg-surface-low"
          data-testid="show-all-photos"
        >
          <Icon name="viewGrid" className="w-4 h-4" strokeWidth={1.75} />
          <span>Show all {photos.length} photos</span>
        </button>
      )}
    </section>
  )
}
