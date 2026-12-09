"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react"

import type { Stay } from "@lib/data/stays"

import Icon from "@modules/layout/components/icon"
import { BTN, CARD, CHIP, CONTAINER } from "@modules/layout/site-map"

import {
  activeFilterCount,
  AMENITY_FILTERS,
  formatDates,
  GUEST_OPTIONS,
  money,
  PRICE,
  SORTS,
  STAY_TYPES,
  toQueryString,
  TYPE_LABELS,
  type SearchState,
} from "../params"
import FilterDropdown from "./filter-dropdown"
import StayMap from "./stay-map"

const PILL_INPUT =
  "min-h-9 px-gutter-md rounded-full hover:bg-surface-low focus:bg-surface-low text-label-lg text-on-surface bg-transparent focus:outline-none"
const SELECT =
  "min-h-10 rounded border border-outline-variant bg-surface-lowest text-body-md text-on-surface pl-gutter-md pr-gutter-xl py-gutter-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
// lg+: gap under the map, and its smallest height
const GAP = 16
const MIN_MAP = 320

type Props = {
  state: SearchState
  count: number
  // This page's stays, for the map pins
  stays: Stay[]
  // The cards and pagination, rendered on the server
  children: ReactNode
}

// Search results page (design/04_search_results_page): toolbar with the search
// bar, filters panel (stay type, price and amenities dropdowns, instant book),
// results with sort, and the map. Every control writes the URL; the server
// renders the results for it.
export default function SearchView({ state, count, stays, children }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  // Filters panel: null until toggled, then open on desktop and collapsed on
  // phones (as in the design), by CSS so the server render matches
  const [filtersOpen, setFiltersOpen] = useState<boolean | null>(null)
  // Map beside the list, hidden, or full width (lg and up); below lg the
  // floating switch shows the list or the map
  const [map, setMap] = useState<"on" | "off" | "full">("on")
  const [view, setView] = useState<"list" | "map">("list")
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  // lg+: the map is fixed where it sits at the top of the page (below the
  // toolbar) and fits the viewport from there; scrolling moves only the list.
  // Its place and size change only with the window or the toolbar's height.
  const results = useRef<HTMLDivElement>(null)
  const aside = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const grid = results.current
    const element = aside.current
    if (!grid || !element) return
    const wide = window.matchMedia("(min-width: 1024px)")
    const fit = () => {
      if (!wide.matches) {
        element.style.top = ""
        element.style.height = ""
        return
      }
      // The grid doesn't stick, so its page position is where the map rests
      const top =
        grid.getBoundingClientRect().top +
        window.scrollY +
        parseFloat(getComputedStyle(grid).paddingTop)
      element.style.top = `${top}px`
      element.style.height = `${Math.max(window.innerHeight - top - GAP, MIN_MAP)}px`
    }
    fit()
    // The toolbar and filters panel above change height (filters toggled)
    const observer = new ResizeObserver(fit)
    for (let el = grid.previousElementSibling; el; el = el.previousElementSibling) {
      observer.observe(el)
    }
    window.addEventListener("resize", fit)
    wide.addEventListener("change", fit)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", fit)
      wide.removeEventListener("change", fit)
    }
  }, [])

  // The pin clicked on the map; its card is highlighted in the list
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // The cards are rendered on the server, so the highlight is set on them here.
  // The card scrolls into view when the list is beside the map.
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>("[data-stay-id]")
    cards.forEach((card) => {
      card.dataset.selected = String(card.dataset.stayId === selectedId)
    })
    const card = [...cards].find((c) => c.dataset.stayId === selectedId)
    if (card && card.offsetParent !== null) {
      card.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }
  }, [selectedId, stays])

  useEffect(() => {
    if (map !== "full") return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMap("on")
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [map])

  // The card under the pointer lifts its pin
  const onCardHover = (event: MouseEvent<HTMLElement>) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-stay-id]")
    const id = card?.dataset.stayId ?? null
    if (id !== hoveredId) setHoveredId(id)
  }
  const [price, setPrice] = useState(state.maxPrice ?? PRICE.max)
  // The slider follows the URL when it changes (a removed pill, Reset)
  const [urlPrice, setUrlPrice] = useState(state.maxPrice)
  if (urlPrice !== state.maxPrice) {
    setUrlPrice(state.maxPrice)
    setPrice(state.maxPrice ?? PRICE.max)
  }

  const toggleFilters = () =>
    setFiltersOpen(
      (open) => !(open ?? !window.matchMedia("(max-width: 767px)").matches)
    )

  // Any change but paging starts again from page 1
  const go = (patch: Partial<SearchState>) =>
    startTransition(() => {
      router.push(`${pathname}${toQueryString({ ...state, page: 1, ...patch })}`, {
        scroll: false,
      })
    })

  const reset = () =>
    go({ type: "", maxPrice: null, amenities: [], instant: false })

  const commitPrice = () => {
    const maxPrice = price >= PRICE.max ? null : price
    if (maxPrice !== state.maxPrice) go({ maxPrice })
  }

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const checkIn = String(form.get("check_in") ?? "")
    const checkOut = String(form.get("check_out") ?? "")
    const datesOk = !!checkIn && !!checkOut && checkOut > checkIn
    go({
      q: String(form.get("q") ?? "").trim(),
      checkIn: datesOk ? checkIn : "",
      checkOut: datesOk ? checkOut : "",
      guests: Number(form.get("guests")) || null,
    })
  }

  // The clear button shows while the search is set or something is typed
  const searchForm = useRef<HTMLFormElement>(null)
  const [typed, setTyped] = useState(false)
  const searchSet = !!(state.q || state.checkIn || state.checkOut || state.guests)

  const onSearchInput = () => {
    const form = searchForm.current
    if (!form) return
    setTyped([...new FormData(form).values()].some((v) => String(v).trim() !== ""))
  }

  const clearSearch = () => {
    const form = searchForm.current
    form?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((el) => {
      el.value = ""
    })
    setTyped(false)
    if (searchSet) go({ q: "", checkIn: "", checkOut: "", guests: null })
    form?.querySelector<HTMLInputElement>("input[name=q]")?.focus()
  }

  const toggleAmenity = (amenity: string) =>
    go({
      amenities: state.amenities.includes(amenity)
        ? state.amenities.filter((a) => a !== amenity)
        : [...state.amenities, amenity],
    })

  // Active filter pills, each removes its filter
  const pills: [key: string, label: string, remove: Partial<SearchState>][] = []
  if (state.type) pills.push(["type", TYPE_LABELS[state.type], { type: "" }])
  if (state.maxPrice) pills.push(["price", `Up to $${state.maxPrice}`, { maxPrice: null }])
  state.amenities.forEach((a) =>
    pills.push([`amenity:${a}`, a, { amenities: state.amenities.filter((x) => x !== a) }])
  )
  if (state.instant) pills.push(["instant", "Instant book", { instant: false }])
  const filterCount = activeFilterCount(state)

  const dates = formatDates(state.checkIn, state.checkOut)
  const summary = [
    `${count} ${count === 1 ? "stay" : "stays"} found`,
    dates,
    state.guests ? `${state.guests} ${state.guests === 1 ? "guest" : "guests"}` : "",
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <>
      {/* Toolbar: search bar, filters and map toggles */}
      <div className="mt-gutter-md bg-surface-lowest border-b border-outline-variant">
        <div className={`${CONTAINER} py-gutter-md flex flex-col gap-gutter-md`}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <form
              role="search"
              method="get"
              action={pathname}
              onSubmit={onSearch}
              onInput={onSearchInput}
              ref={searchForm}
              className="flex-1 min-w-0 max-w-2xl flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-lowest border border-outline-variant shadow-sm"
            >
              <label htmlFor="results-where" className="flex items-center gap-gutter-sm min-w-0 flex-1 px-gutter-md">
                <Icon name="pin" className="w-5 h-5 text-on-surface-variant shrink-0" strokeWidth={1.75} />
                <span className="sr-only">Destination</span>
                <input
                  id="results-where"
                  key={state.q}
                  type="search"
                  name="q"
                  defaultValue={state.q}
                  placeholder="Where to?"
                  className="w-full min-w-0 bg-transparent text-label-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none"
                />
              </label>
              <span className="hidden sm:block h-6 w-px bg-outline-variant" aria-hidden="true" />
              <label className="hidden sm:block">
                <span className="sr-only">Check-in</span>
                <input
                  key={`in-${state.checkIn}`}
                  type="date"
                  name="check_in"
                  defaultValue={state.checkIn}
                  className={`${PILL_INPUT} w-36`}
                />
              </label>
              <label className="hidden sm:block">
                <span className="sr-only">Check-out</span>
                <input
                  key={`out-${state.checkOut}`}
                  type="date"
                  name="check_out"
                  defaultValue={state.checkOut}
                  className={`${PILL_INPUT} w-36`}
                />
              </label>
              <span className="hidden sm:block h-6 w-px bg-outline-variant" aria-hidden="true" />
              <label className="hidden sm:block">
                <span className="sr-only">Guests</span>
                <select
                  key={`guests-${state.guests}`}
                  name="guests"
                  defaultValue={state.guests ?? ""}
                  className={`${PILL_INPUT} cursor-pointer`}
                >
                  <option value="">Guests</option>
                  {GUEST_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                      {n === GUEST_OPTIONS[GUEST_OPTIONS.length - 1] ? "+" : ""} {n === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </label>
              {(searchSet || typed) && (
                <button
                  type="button"
                  aria-label="Clear search"
                  title="Clear search"
                  onClick={clearSearch}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-low hover:text-on-surface shrink-0"
                >
                  <Icon name="x" className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search stays"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary hover:bg-primary-hover shrink-0"
              >
                <Icon name="search" className="w-5 h-5" />
              </button>
            </form>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                aria-expanded={filtersOpen ?? true}
                aria-controls="filters-panel"
                onClick={toggleFilters}
                className={`${CHIP.base} ${CHIP.off} min-h-10 aria-expanded:bg-surface-low`}
              >
                <Icon name="adjustments" className="w-4 h-4" strokeWidth={1.75} />
                <span>Filters</span>
                {filterCount > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary text-label-sm tabular-nums inline-flex items-center justify-center">
                    {filterCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-pressed={map !== "off"}
                onClick={() => setMap((m) => (m === "off" ? "on" : "off"))}
                className={`hidden lg:inline-flex ${CHIP.base} min-h-10 ${CHIP.off} aria-pressed:bg-primary aria-pressed:border-primary aria-pressed:text-on-primary`}
              >
                <Icon name="map" className="w-4 h-4" strokeWidth={1.75} />
                <span>{map === "off" ? "Show map" : "Hide map"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters panel */}
      <div
        id="filters-panel"
        className={`bg-surface-low border-b border-outline-variant ${filtersOpen === null ? "hidden md:block" : filtersOpen ? "" : "hidden"}`}
      >
        <div
          className={`${CONTAINER} py-gutter-md flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-gutter-lg`}
        >
          <div className="flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="type-select" className="text-label-md text-on-surface-variant w-20 md:w-auto">
                Stay type
              </label>
              <select
                id="type-select"
                value={state.type}
                onChange={(e) => go({ type: e.target.value })}
                className={SELECT}
              >
                {STAY_TYPES.map(([value, label]) => (
                  <option key={value || "all"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <FilterDropdown
              label="Price"
              value={state.maxPrice ? `Up to $${state.maxPrice}` : undefined}
              active={!!state.maxPrice}
              onClear={() => {
                setPrice(PRICE.max)
                go({ maxPrice: null })
              }}
              onClose={commitPrice}
            >
              <label htmlFor="price-slider" className="text-label-md text-on-surface-variant">
                Max price per night
              </label>
              <p id="price-label" className="text-title-md text-on-surface tabular-nums mt-gutter-xs">
                {price >= PRICE.max ? "Any price" : `Up to $${price}`}
              </p>
              <input
                id="price-slider"
                type="range"
                min={PRICE.min}
                max={PRICE.max}
                step={PRICE.step}
                value={price}
                aria-describedby="price-label"
                onChange={(e) => setPrice(Number(e.target.value))}
                onPointerUp={commitPrice}
                onKeyUp={commitPrice}
                className="w-full mt-gutter-sm accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-label-sm text-on-surface-variant tabular-nums">
                <span>{money(PRICE.min)}</span>
                <span>{money(PRICE.max)}+</span>
              </div>
            </FilterDropdown>
            <FilterDropdown
              label="Amenities"
              value={state.amenities.length ? String(state.amenities.length) : undefined}
              active={state.amenities.length > 0}
              onClear={() => go({ amenities: [] })}
              panelClassName="w-80"
            >
              <fieldset>
                <legend className="sr-only">Amenities</legend>
                <ul className="grid grid-cols-1 gap-gutter-xs max-h-80 overflow-y-auto">
                  {AMENITY_FILTERS.map(({ icon, label }) => (
                    <li key={label}>
                      <label className="flex items-center gap-gutter-sm min-h-10 px-gutter-sm rounded hover:bg-surface-low cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={state.amenities.includes(label)}
                          onChange={() => toggleAmenity(label)}
                          className="w-4 h-4 rounded-sm accent-primary"
                        />
                        <Icon name={icon} className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} />
                        <span className="text-body-md text-on-surface">{label}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            </FilterDropdown>
            <label className="inline-flex items-center gap-gutter-xs min-h-10 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={state.instant}
                onChange={() => go({ instant: !state.instant })}
                className="w-4 h-4 rounded-sm accent-primary"
              />
              <span className="text-body-sm text-on-surface">Instant book</span>
            </label>
          </div>
          <button
            type="button"
            onClick={reset}
            className="self-start md:self-auto text-label-md text-primary hover:underline min-h-10"
          >
            Reset all
          </button>
        </div>
      </div>

      {/* Results beside the map; data-map and data-view drive the layout */}
      <div
        ref={results}
        data-map={map}
        data-view={view}
        className={`group/results ${CONTAINER} py-gutter-xl grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_42%] lg:data-[map=off]:grid-cols-1 lg:data-[map=full]:grid-cols-1 gap-gutter-xl items-start`}
      >
        <section
          aria-labelledby="results-title"
          onMouseOver={onCardHover}
          onMouseLeave={() => setHoveredId(null)}
          className="flex flex-col gap-gutter-lg min-w-0 group-data-[view=map]/results:hidden lg:group-data-[view=map]/results:flex lg:group-data-[map=full]/results:hidden"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <h1 id="results-title" className="text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                {state.q ? `Stays for “${state.q}”` : "Countryside cottages & glampings"}
              </h1>
              <p className="text-body-md text-on-surface-variant mt-gutter-xs tabular-nums" aria-live="polite">
                {summary}
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="sort-select" className="text-label-md text-on-surface-variant">
                Sort by
              </label>
              <select
                id="sort-select"
                value={state.sort}
                onChange={(e) => go({ sort: e.target.value })}
                className={SELECT}
              >
                {SORTS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pills.length > 0 && (
            <div className="flex flex-wrap items-center gap-gutter-sm" aria-label="Active filters">
              {pills.map(([key, label, remove]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={`Remove filter: ${label}`}
                  onClick={() => go(remove)}
                  className="inline-flex items-center gap-1 min-h-8 px-3 rounded-full bg-primary-subtle text-primary text-label-md"
                >
                  <span>{label}</span>
                  <Icon name="x" className="w-4 h-4" />
                </button>
              ))}
            </div>
          )}

          <div
            aria-busy={pending}
            className={`flex flex-col gap-gutter-lg transition-opacity duration-state-change ${pending ? "opacity-60" : ""}`}
          >
            {count > 0 ? (
              children
            ) : (
              <div className={`${CARD} p-section text-center flex flex-col items-center gap-gutter-md`}>
                <span className="w-14 h-14 rounded-full bg-surface-low text-on-surface-variant flex items-center justify-center">
                  <Icon name="searchOff" className="w-7 h-7" strokeWidth={1.75} />
                </span>
                <h2 className="text-title-lg text-on-surface">No stays match this search</h2>
                <p className="text-body-md text-on-surface-variant max-w-md text-pretty">
                  Try other dates, raise your nightly budget or clear a few filters to see more US
                  cottages and glampings.
                </p>
                <button type="button" onClick={reset} className={BTN.primary}>
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* lg+: fixed in place while the list scrolls; top and height are set
            by the layout effect above */}
        <aside
          ref={aside}
          aria-label="Map of stays"
          className="relative overflow-hidden rounded-md border border-outline-variant bg-map-land shadow-sm min-h-[70vh] lg:min-h-0 lg:sticky hidden lg:block group-data-[view=map]/results:block lg:group-data-[map=off]/results:hidden"
        >
          <StayMap
            stays={stays}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onSelect={setSelectedId}
            full={map === "full"}
            onToggleFull={() => setMap((m) => (m === "full" ? "on" : "full"))}
          />
        </aside>

        {/* Phones and tablets: floating list/map switch */}
        <button
          type="button"
          onClick={() => {
            setView((v) => (v === "map" ? "list" : "map"))
            window.scrollTo({ top: 0 })
          }}
          className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-gutter-sm min-h-11 px-gutter-xl rounded-full bg-surface-inverse text-on-inverse shadow-lg text-label-lg"
        >
          <Icon name={view === "map" ? "list" : "map"} className="w-5 h-5" strokeWidth={1.75} />
          {view === "map" ? "Show list" : "Show map"}
        </button>
      </div>
    </>
  )
}
