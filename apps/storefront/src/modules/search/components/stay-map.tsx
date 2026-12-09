"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import type { Map as MapLibreMap, Marker } from "maplibre-gl"
import { useEffect, useRef, useState } from "react"

import type { Stay } from "@lib/data/stays"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { CARD } from "@modules/layout/site-map"

import { money } from "../params"

// Vector tiles with no key (OpenFreeMap, OpenStreetMap data); any MapLibre
// style URL can replace it
const STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ||
  "https://tiles.openfreemap.org/styles/positron"

// The contiguous US, when no stay has a pin
const US_BOUNDS: [[number, number], [number, number]] = [
  [-124.8, 24.4],
  [-66.9, 49.4],
]

// Price pin (data-pin in design/pug/components/search/sections.pug)
const PIN =
  "min-h-8 px-gutter-md rounded-full bg-surface-lowest text-on-surface border border-outline-variant shadow-md text-label-lg tabular-nums transition-transform duration-card-hover hover:scale-105 data-[hover=true]:scale-110 data-[hover=true]:z-10 aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:border-primary aria-pressed:z-20"

type Props = {
  stays: Stay[]
  // The stay whose card the pointer is over in the list
  hoveredId: string | null
  // The stay whose pin is pressed; the list highlights its card
  selectedId: string | null
  onSelect: (id: string | null) => void
  full: boolean
  onToggleFull: () => void
}

type Pinned = Stay & { latitude: number; longitude: number }

// MapLibre map with a price pin per stay on the page; a pin opens a preview
// card of its stay. Pins are approximate: the area, never the address.
export default function StayMap({
  stays,
  hoveredId,
  selectedId,
  onSelect,
  full,
  onToggleFull,
}: Props) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<MapLibreMap | null>(null)
  const markers = useRef(new Map<string, Marker>())
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  // Marker listeners are made once per pin set: they call the latest onSelect
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  }, [onSelect])

  const pinned = stays.filter(
    (s): s is Pinned => s.latitude !== null && s.longitude !== null
  )
  const selected = pinned.find((s) => s.id === selectedId) ?? null
  const pinKey = pinned.map((s) => `${s.id}:${s.price}`).join("|")

  // Create the map once; maplibre-gl only runs in the browser
  useEffect(() => {
    let cancelled = false
    let created: MapLibreMap | null = null
    const pins = markers.current

    import("maplibre-gl")
      .then(({ Map, AttributionControl, getVersion, setWorkerUrl }) => {
        if (cancelled || !container.current) return
        setWorkerUrl(`/api/maplibre-worker?v=${getVersion()}`)
        created = new Map({
          container: container.current,
          style: STYLE_URL,
          bounds: US_BOUNDS,
          fitBoundsOptions: { padding: 24 },
          attributionControl: false,
          cooperativeGestures: false,
        })
        created.addControl(new AttributionControl({ compact: true }), "bottom-right")
        created.on("load", () => setReady(true))
        created.on("error", (event) => {
          // A missing tile is fine; a style that can't load leaves no map
          if (!created?.isStyleLoaded()) setFailed(!!event.error)
        })
        map.current = created
      })
      .catch(() => setFailed(true))

    return () => {
      cancelled = true
      created?.remove()
      map.current = null
      pins.clear()
    }
  }, [])

  // One price pin per stay; fit the view to them when the results change
  useEffect(() => {
    const current = map.current
    if (!ready || !current) return
    let cancelled = false

    import("maplibre-gl").then(({ Marker, LngLatBounds }) => {
      if (cancelled) return
      markers.current.forEach((marker) => marker.remove())
      markers.current.clear()

      const bounds = new LngLatBounds()
      pinned.forEach((stay) => {
        const element = document.createElement("button")
        element.type = "button"
        element.className = PIN
        element.textContent = money(stay.price)
        element.dataset.pin = stay.id
        element.setAttribute("aria-label", `${stay.title}, ${money(stay.price)} per night`)
        element.setAttribute("aria-pressed", "false")
        element.addEventListener("click", (event) => {
          event.stopPropagation()
          select.current(stay.id)
        })
        markers.current.set(
          stay.id,
          new Marker({ element, anchor: "center" })
            .setLngLat([stay.longitude, stay.latitude])
            .addTo(current)
        )
        bounds.extend([stay.longitude, stay.latitude])
      })

      if (pinned.length) {
        current.fitBounds(bounds, { padding: 64, maxZoom: 11, duration: 0 })
      } else {
        current.fitBounds(US_BOUNDS, { padding: 24, duration: 0 })
      }
    })

    return () => {
      cancelled = true
    }
    // pinKey stands for the pins; the array itself is new on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pinKey])

  // Clicking the map closes the preview
  useEffect(() => {
    const current = map.current
    if (!ready || !current) return
    const close = () => select.current(null)
    current.on("click", close)
    return () => {
      current.off("click", close)
    }
  }, [ready])

  // Pressed and hovered pins
  useEffect(() => {
    markers.current.forEach((marker, id) => {
      const element = marker.getElement()
      element.setAttribute("aria-pressed", String(id === selectedId))
      element.dataset.hover = String(id === hoveredId)
    })
  }, [selectedId, hoveredId, pinKey, ready])

  // Redraw at the container's size: it follows the viewport while scrolling,
  // goes full width, and is shown or hidden on phones
  useEffect(() => {
    const element = container.current
    if (!ready || !element) return
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => map.current?.resize())
    })
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [ready])

  const zoom = (by: number) => map.current?.zoomTo(map.current.getZoom() + by)

  return (
    <div className="absolute inset-0">
      {/* maplibre-gl makes its container position: relative, so it is sized, not inset */}
      <div ref={container} className="w-full h-full" />

      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-gutter-sm text-center p-gutter-lg bg-surface-low">
          <Icon name="map" className="w-8 h-8 text-on-surface-variant" strokeWidth={1.5} />
          <p className="text-body-md text-on-surface-variant">The map couldn&apos;t load.</p>
        </div>
      )}

      {/* Desktop: the map takes the whole width (list hidden) and back */}
      <button
        type="button"
        aria-pressed={full}
        onClick={onToggleFull}
        className="hidden lg:inline-flex absolute top-gutter-md right-[64px] items-center gap-gutter-sm min-h-10 px-gutter-lg rounded-full bg-surface-lowest border border-outline-variant shadow-sm text-label-lg text-on-surface hover:bg-surface-low transition-colors duration-state-change"
      >
        <Icon name={full ? "list" : "expand"} className="w-4 h-4" strokeWidth={1.75} />
        {full ? "Show list" : "Expand map"}
      </button>
      <div className="absolute top-gutter-md right-gutter-md flex flex-col rounded-full bg-surface-lowest border border-outline-variant shadow-sm overflow-hidden">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => zoom(1)}
          className="w-10 h-10 inline-flex items-center justify-center hover:bg-surface-low"
        >
          <Icon name="plus" className="w-5 h-5" />
        </button>
        <span className="h-px bg-outline-variant" />
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => zoom(-1)}
          className="w-10 h-10 inline-flex items-center justify-center hover:bg-surface-low"
        >
          <Icon name="minus" className="w-5 h-5" />
        </button>
      </div>

      {/* Preview card of the selected pin (+stayRow in stay-card.pug) */}
      {selected && (
        <div
          className={`absolute left-gutter-md right-gutter-md bottom-24 lg:bottom-10 ${full ? "lg:right-auto lg:w-96" : ""}`}
        >
          <LocalizedClientLink
            href={`/products/${selected.handle}`}
            className={`flex items-center gap-gutter-md p-gutter-sm ${CARD} shadow-lg hover:shadow-md transition-shadow duration-card-hover`}
          >
            {selected.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.thumbnail}
                alt=""
                className="w-20 h-16 rounded object-cover bg-surface-container shrink-0"
              />
            ) : (
              <span className="w-20 h-16 rounded bg-surface-container shrink-0" />
            )}
            <span className="flex flex-col gap-gutter-xs min-w-0 flex-1">
              <span className="text-title-sm text-on-surface truncate">{selected.title}</span>
              <span className="text-body-sm text-on-surface-variant truncate">
                {[selected.city, selected.province].filter(Boolean).join(", ")}
              </span>
              <span className="text-title-sm text-primary tabular-nums">
                {money(selected.price)} / night
              </span>
            </span>
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}
