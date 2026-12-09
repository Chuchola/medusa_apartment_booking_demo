"use client"

import { useParams, useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"

import {
  addListingPhoto,
  createListing,
  submitListing,
  updateListing,
  type Listing,
  type ListingResult,
} from "@lib/data/listings"
import {
  FormAlert,
  FormField,
  SelectField,
  TextAreaField,
} from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { announceSessionChange } from "@modules/layout/components/use-session-person"
import {
  BADGE,
  BTN,
  CARD,
  CONTAINER,
  EYEBROW,
  ROUTES,
  TILE,
} from "@modules/layout/site-map"

import AvailabilityStep from "../components/availability-step"
import {
  ChoiceTile,
  Counter,
  MoneyField,
  RequiredSelect,
  StepHeading,
} from "../components/wizard-fields"
import {
  BOOKING_MODES,
  CANCEL_POLICIES,
  CHECK_IN_TIMES,
  CHECK_OUT_TIMES,
  HOST_FEE,
  LISTING_AMENITIES,
  LISTING_STEPS,
  LISTING_TYPES,
  MAX_PHOTOS,
  MAX_PRICE,
  MAX_TITLE,
  MIN_DESCRIPTION,
  MIN_NIGHTS,
  MIN_PRICE,
  US_STATES,
  type StepKey,
} from "../data"

// "Post a new listing" wizard, ported from design/pug/pages/16_new_listing_page.pug.
// Each "Next" checks the step and saves it to the
// draft (the first one creates it); photos upload as they are picked; the last
// step sends the listing to moderation.

const STATUS_LABEL: Record<Listing["status"], string> = {
  draft: "Draft",
  rejected: "Changes requested",
  proposed: "In review",
  published: "Published",
}

// The "flex" utility would beat the hidden attribute, so hidden steps swap it for "hidden"
const STEP = "flex flex-col gap-gutter-lg min-w-0"

const PHOTO_SIDE = 1920
const MAX_SOURCE_BYTES = 20 * 1024 * 1024

const nights = (n: number) => `${n} night${n === 1 ? "" : "s"}`
const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

// Scales the photo so its long side is at most 1920px and re-encodes it as
// JPEG, which also drops EXIF data such as the GPS position
async function toListingJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, PHOTO_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("no canvas")
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("encode"))),
      "image/jpeg",
      0.85
    )
  )
}

// The fields a step saves, read from the form
function stepData(key: StepKey, form: HTMLFormElement) {
  const fd = new FormData(form)
  const text = (name: string) => String(fd.get(name) ?? "").trim()
  const num = (name: string) => (text(name) === "" ? null : Number(text(name)))

  switch (key) {
    case "details":
      return {
        title: text("title"),
        property_type: text("property_type"),
        description: text("description"),
        guests: num("guests"),
        bedrooms: num("bedrooms"),
        beds: num("beds"),
        baths: num("baths"),
      }
    case "location":
      return {
        address_1: text("address_1"),
        address_2: text("address_2") || null,
        city: text("city"),
        province: text("province"),
        postal_code: text("postal_code"),
      }
    case "amenities":
      return { amenities: fd.getAll("amenities").map(String) }
    case "pricing":
      return {
        price: num("price"),
        cleaning_fee: num("cleaning_fee"),
        booking_mode: text("booking_mode"),
      }
    case "rules":
      return {
        check_in_time: text("check_in_time"),
        check_out_time: text("check_out_time"),
        min_nights: parseInt(text("min_nights"), 10),
        cancellation_policy: text("cancellation_policy"),
        house_rules: text("house_rules") || null,
      }
    case "availability":
      return {
        hosted_weekdays: fd.getAll("hosted_weekdays").map(Number),
        booking_window_months: num("booking_window_months"),
        advance_notice_days: num("advance_notice_days"),
        availability_exceptions: JSON.parse(text("availability_exceptions") || "[]"),
      }
    default:
      return null
  }
}

// Live preview card values, read from the form on every change
function previewOf(form: HTMLFormElement | null, listing: Listing | null) {
  const fd = form ? new FormData(form) : null
  const get = (name: string, fallback: string | number | null | undefined) =>
    fd ? String(fd.get(name) ?? "").trim() : String(fallback ?? "")
  return {
    title: get("title", listing?.title),
    type: get("property_type", listing?.property_type ?? LISTING_TYPES[0].value),
    city: get("city", listing?.city),
    state: get("province", listing?.province),
    price: Number(get("price", listing?.price)) || 0,
    amenities: fd ? fd.getAll("amenities").length : listing?.amenities.length ?? 0,
  }
}

function StepNav({
  step,
  reached,
  missing,
  onGo,
}: {
  step: number
  reached: number
  // Steps the saved listing still lacks (from the API): never marked done
  missing: string[]
  onGo: (index: number) => void
}) {
  return (
    <>
      <nav
        aria-label="Listing steps"
        className={`hidden lg:block ${CARD} p-gutter-sm lg:sticky lg:top-28`}
      >
        <ol className="flex flex-col gap-gutter-xs">
          {LISTING_STEPS.map((s, i) => {
            // Done: visited and complete. The last step counts once its photos are in,
            // even before "Submit" (photos are saved as they upload).
            const state =
              i === step
                ? "current"
                : (i < step || i <= reached) && !missing.includes(s.key)
                  ? "done"
                  : "todo"
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => onGo(i)}
                  data-state={state}
                  aria-current={i === step ? "step" : undefined}
                  disabled={i > reached}
                  className="group/step w-full flex items-center gap-gutter-md min-h-11 px-gutter-md rounded text-left text-label-lg text-on-surface-variant enabled:hover:bg-surface-low disabled:cursor-default data-[state=current]:bg-primary-subtle data-[state=current]:text-primary data-[state=done]:text-on-surface"
                >
                  <span className="w-7 h-7 rounded-full border border-outline-variant inline-flex items-center justify-center text-label-sm tabular-nums shrink-0 group-data-[state=current]/step:border-primary group-data-[state=current]/step:bg-primary group-data-[state=current]/step:text-on-primary group-data-[state=done]/step:bg-success group-data-[state=done]/step:border-success group-data-[state=done]/step:text-white">
                    <span className="group-data-[state=done]/step:hidden">{i + 1}</span>
                    <Icon
                      name="check"
                      className="w-4 h-4 hidden group-data-[state=done]/step:block"
                      strokeWidth={2.5}
                    />
                  </span>
                  <span className="flex-1">{s.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
      <div className="lg:hidden flex flex-col gap-gutter-sm">
        <span className="text-label-lg text-on-surface">
          Step {step + 1} of {LISTING_STEPS.length} · {LISTING_STEPS[step].label}
        </span>
        <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-surface-enter"
            style={{ width: `${((step + 1) / LISTING_STEPS.length) * 100}%` }}
          />
        </div>
      </div>
    </>
  )
}

function PreviewCard({
  preview,
  cover,
  status,
}: {
  preview: ReturnType<typeof previewOf>
  cover: string | null
  status: Listing["status"] | "draft"
}) {
  const type = LISTING_TYPES.find((t) => t.value === preview.type)
  return (
    <aside
      aria-label="Listing preview"
      className="hidden xl:flex flex-col gap-gutter-md sticky top-28"
    >
      <p className="text-label-md uppercase tracking-wider text-on-surface-variant">
        Preview
      </p>
      <article className={`${CARD} overflow-hidden`}>
        <div className="relative aspect-[4/3] bg-surface-container flex items-center justify-center text-on-surface-variant">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-gutter-xs text-label-md">
              <Icon name="camera" className="w-8 h-8" strokeWidth={1.5} />
              <span>Cover photo</span>
            </span>
          )}
          <span
            className={`absolute top-gutter-sm left-gutter-sm ${BADGE.base} ${BADGE.neutral}`}
          >
            {STATUS_LABEL[status]}
          </span>
        </div>
        <div className="p-gutter-md flex flex-col gap-gutter-xs">
          <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">
            {type?.label ?? "Property type"}
          </span>
          <h3 className="text-title-md text-on-surface break-words">
            {preview.title || "Your listing title"}
          </h3>
          <p className="text-body-sm text-on-surface-variant">
            {[preview.city, preview.state].filter(Boolean).join(", ") || "City, State"}
          </p>
          <p className="pt-gutter-xs">
            <span className="text-title-md text-on-surface tabular-nums">
              {preview.price ? `$${preview.price}` : "$—"}
            </span>
            <span className="text-body-sm text-on-surface-variant"> / night</span>
          </p>
        </div>
      </article>
      <div className="rounded-md bg-surface-low border border-outline-variant p-gutter-md flex items-start gap-gutter-sm text-body-sm text-on-surface-variant">
        <Icon name="info" className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
        <span>
          {status === "published"
            ? "Changes are saved at every step and show to travelers right away."
            : "Your draft is saved at every step. Nothing is public until our team approves it."}
        </span>
      </div>
    </aside>
  )
}

export default function ListingWizard({ listing: initial }: { listing: Listing | null }) {
  const formRef = useRef<HTMLFormElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { countryCode } = useParams<{ countryCode: string }>()
  const [listing, setListing] = useState<Listing | null>(initial)
  const [step, setStep] = useState(0)
  // A listing being resumed can jump to any step
  const [reached, setReached] = useState(initial ? LISTING_STEPS.length - 1 : 0)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [uploading, setUploading] = useState(0)
  const [drag, setDrag] = useState(false)
  const [weekdayError, setWeekdayError] = useState(false)
  const [preview, setPreview] = useState(() => previewOf(null, initial))
  const [capacity, setCapacity] = useState({
    guests: initial?.guests ?? 2,
    bedrooms: initial?.bedrooms ?? 1,
    beds: initial?.beds ?? 1,
    baths: initial?.baths ?? 1,
  })

  const current = LISTING_STEPS[step]
  const photos = listing?.photos ?? []
  const last = step === LISTING_STEPS.length - 1
  const busy = pending || uploading > 0
  // Published: edits apply right away, no new review
  const live = listing?.status === "published"

  const refreshPreview = () => setPreview(previewOf(formRef.current, listing))

  const apply = (result: ListingResult) => {
    if (result.error) {
      setError(result.error)
      return false
    }
    setListing(result.listing!)
    setError(null)
    return true
  }

  // Native checks of the visible step's fields; reports the first problem
  const stepIsValid = () => {
    const form = formRef.current!
    const fieldset = form.querySelector<HTMLFieldSetElement>(`[data-step="${step}"]`)!
    const description = form.elements.namedItem("description") as HTMLTextAreaElement
    description.setCustomValidity(
      description.value.trim().length < MIN_DESCRIPTION
        ? `Write at least ${MIN_DESCRIPTION} characters.`
        : ""
    )
    // Fields with a form attribute (the exception form) aren't the wizard's
    const fields = fieldset.querySelectorAll<HTMLInputElement>(
      "input:not([form]), select, textarea"
    )
    if (!Array.from(fields).every((field) => field.reportValidity())) return false
    if (current.key === "availability" && !fieldset.querySelector("[name=hosted_weekdays]:checked")) {
      setWeekdayError(true)
      return false
    }
    return true
  }

  // Saves the current step, then shows `target`
  const go = (target: number) => {
    setError(null)
    if (target < step) {
      setStep(target)
      return
    }
    if (!stepIsValid()) return

    const data = stepData(current.key, formRef.current!)
    startTransition(async () => {
      if (data) {
        const result = listing
          ? await updateListing(listing.id, data)
          : await createListing(data)
        if (!apply(result)) return
        if (!listing) {
          // A refresh or a later visit resumes this draft
          window.history.replaceState(null, "", `?id=${result.listing!.id}`)
          // The first draft makes the user a host: the header menu adds "Your listings"
          announceSessionChange()
        }
      }
      setStep(target)
      setReached((r) => Math.max(r, target))
      window.scrollTo({ top: 0, behavior: "smooth" })
    })
  }

  const toListings = () => router.push(`/${countryCode}${ROUTES.listings}`)

  // Saves the current step, then goes to "Your listings". Nothing to save
  // (an untouched new listing, the photos step, a listing in review): just
  // leaves. A step with a problem stays open with the problem shown.
  const saveAndExit = () => {
    setError(null)
    const form = formRef.current!
    const data = stepData(current.key, form)
    const untouched =
      !listing && !String(new FormData(form).get("title") ?? "").trim()
    if (!data || untouched || listing?.status === "proposed") {
      toListings()
      return
    }
    if (!stepIsValid()) return

    startTransition(async () => {
      const result = listing
        ? await updateListing(listing.id, data)
        : await createListing(data)
      if (!apply(result)) return
      // The first draft makes the user a host: the header menu adds "Your listings"
      if (!listing) announceSessionChange()
      toListings()
    })
  }

  const submit = () => {
    setError(null)
    if (!listing) return
    if (!photos.length) {
      setError("Add at least one photo to submit.")
      return
    }
    // A published listing changes in place: save the step and go back
    if (live) {
      const data = stepData(current.key, formRef.current!)
      startTransition(async () => {
        if (data && !apply(await updateListing(listing.id, data))) return
        router.push(`/${countryCode}${ROUTES.listings}`)
      })
      return
    }
    startTransition(async () => {
      const result = await submitListing(listing.id)
      if (result.error) {
        setError(result.error)
        return
      }
      // Its review status shows on the listing's card
      router.push(`/${countryCode}${ROUTES.listings}`)
    })
  }

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length || !listing) return
    setError(null)
    const room = MAX_PHOTOS - photos.length
    const picked = Array.from(files).slice(0, room)
    if (files.length > room) {
      setError(`A listing can have up to ${MAX_PHOTOS} photos.`)
    }

    // One at a time, in the order picked, so the cover is the first one
    for (const file of picked) {
      if (!file.type.startsWith("image/") || file.size > MAX_SOURCE_BYTES) {
        setError(`${file.name}: choose an image under 20 MB.`)
        continue
      }
      setUploading((n) => n + 1)
      try {
        const formData = new FormData()
        formData.append("photo", await toListingJpeg(file), "photo.jpg")
        apply(await addListingPhoto(listing.id, formData))
      } catch {
        setError(`${file.name} can't be read. Try a JPEG or PNG.`)
      } finally {
        setUploading((n) => n - 1)
      }
    }
    if (fileRef.current) fileRef.current.value = ""
  }

  const setPhotoOrder = (ids: string[]) => {
    if (!listing) return
    setError(null)
    startTransition(async () => {
      apply(await updateListing(listing.id, { photo_ids: ids }))
    })
  }

  const fee = preview.price * HOST_FEE

  return (
    <div
      className={`${CONTAINER} py-gutter-xl md:py-section flex flex-col gap-gutter-xl`}
      data-testid="listing-wizard"
    >
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className={EYEBROW}>Hosting</span>
          <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">
            {live ? "Edit your listing" : initial ? "Finish your listing" : "Post a new listing"}
          </h1>
          <p className="text-body-md text-on-surface-variant text-pretty">
            {live
              ? "Each step is saved when you move on, and travelers see the changes right away."
              : "Seven short steps. Travelers can book once our team approves your listing."}
          </p>
        </div>
        <button
          type="button"
          onClick={saveAndExit}
          disabled={busy}
          aria-busy={pending}
          className={`${BTN.secondary} disabled:opacity-60`}
          data-testid="listing-save-exit"
        >
          <Icon name="check" className="w-4 h-4" />
          <span>Save &amp; exit</span>
        </button>
      </div>

      {listing?.status === "rejected" && (
        <FormAlert tone="error" title="Changes requested" data-testid="listing-review-note">
          {listing.review_note ?? "Our team asked for changes."} Update the listing
          and submit it again.
        </FormAlert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_300px] gap-gutter-xl items-start">
        <StepNav step={step} reached={reached} missing={listing?.missing ?? []} onGo={go} />

        <form
          ref={formRef}
          noValidate
          onInput={refreshPreview}
          onChange={refreshPreview}
          onSubmit={(e) => {
            e.preventDefault()
            if (last) submit()
            else go(step + 1)
          }}
          className={`${CARD} p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl min-w-0`}
        >
          {/* 1 Details */}
          <fieldset data-step={0} hidden={step !== 0} className={step === 0 ? STEP : "hidden"}>
            <legend className="sr-only">Details</legend>
            <StepHeading index={0} />
            <FormField
              id="listing-title"
              name="title"
              label="Listing title"
              required
              placeholder="e.g. Sycamore Creek A-Frame"
              hint={`Up to ${MAX_TITLE} characters. Lead with what makes it special.`}
              defaultValue={listing?.title ?? ""}
            />
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="text-label-md text-on-surface-variant mb-gutter-sm">
                Property type
                <span className="text-error" aria-hidden="true"> *</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {LISTING_TYPES.map((t, i) => (
                  <ChoiceTile
                    key={t.value}
                    name="property_type"
                    choice={t}
                    required
                    defaultChecked={listing ? listing.property_type === t.value : i === 0}
                  />
                ))}
              </div>
            </fieldset>
            <TextAreaField
              id="listing-description"
              name="description"
              label="Description"
              required
              maxLength={5000}
              placeholder="The setting, the space, what guests will love about staying here…"
              hint={`At least ${MIN_DESCRIPTION} characters.`}
              defaultValue={listing?.description ?? ""}
            />
            <fieldset className="flex flex-col">
              <legend className="text-label-md text-on-surface-variant mb-gutter-xs">Capacity</legend>
              <div className="divide-y divide-outline-variant border-y border-outline-variant">
                {(
                  [
                    ["guests", "Guests", 1, 16],
                    ["bedrooms", "Bedrooms", 0, 10],
                    ["beds", "Beds", 1, 16],
                    ["baths", "Bathrooms", 1, 8],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <Counter
                    key={key}
                    id={`listing-${key}`}
                    label={label}
                    min={min}
                    max={max}
                    value={capacity[key]}
                    onChange={(value) => setCapacity((c) => ({ ...c, [key]: value }))}
                  />
                ))}
              </div>
            </fieldset>
          </fieldset>

          {/* 2 Location */}
          <fieldset data-step={1} hidden={step !== 1} className={step === 1 ? STEP : "hidden"}>
            <legend className="sr-only">Location</legend>
            <StepHeading index={1} />
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-gutter-md">
              <FormField
                id="listing-street"
                name="address_1"
                label="Street address"
                required
                icon="pin"
                autoComplete="street-address"
                placeholder="48120 Sycamore Canyon Rd"
                defaultValue={listing?.address_1 ?? ""}
              />
              <FormField
                id="listing-unit"
                name="address_2"
                label="Unit"
                optional
                placeholder="Cabin 2"
                defaultValue={listing?.address_2 ?? ""}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px_140px] gap-gutter-md">
              <FormField
                id="listing-city"
                name="city"
                label="City"
                required
                autoComplete="address-level2"
                placeholder="Big Sur"
                defaultValue={listing?.city ?? ""}
              />
              <RequiredSelect
                id="listing-state"
                name="province"
                label="State"
                options={US_STATES}
                autoComplete="address-level1"
                defaultValue={listing?.province}
              />
              <FormField
                id="listing-zip"
                name="postal_code"
                label="ZIP code"
                required
                autoComplete="postal-code"
                placeholder="93920"
                pattern="\d{5}"
                title="5 digits"
                mono
                defaultValue={listing?.postal_code ?? ""}
              />
            </div>
            <div className="relative h-56 rounded-md overflow-hidden border border-outline-variant bg-map-land">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 160 C60 140 90 180 150 165 S260 120 300 140 S380 170 400 150 L400 220 L0 220Z" className="fill-map-water" />
                <path d="M0 60 C80 40 120 90 200 70 S320 30 400 55" className="stroke-map-ridge fill-none" strokeWidth={18} />
                <path d="M60 0 C90 60 70 120 120 220" className="stroke-surface-lowest fill-none" strokeWidth={3} />
              </svg>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-primary/15 border-2 border-primary/40" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-primary text-on-primary shadow-md inline-flex items-center justify-center">
                <Icon name="home" className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <p className="absolute bottom-gutter-sm left-gutter-sm right-gutter-sm sm:right-auto rounded bg-surface-lowest/95 px-gutter-md py-gutter-xs text-label-md text-on-surface-variant shadow-sm">
                Guests see this approximate area before booking
              </p>
            </div>
          </fieldset>

          {/* 3 Amenities */}
          <fieldset data-step={2} hidden={step !== 2} className={step === 2 ? STEP : "hidden"}>
            <legend className="sr-only">Amenities</legend>
            <StepHeading index={2} />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-sm">
              {LISTING_AMENITIES.map(([icon, label]) => (
                <label
                  key={label}
                  className="flex items-center gap-gutter-md min-h-12 px-gutter-md rounded-md border border-outline-variant bg-surface-lowest cursor-pointer hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary-subtle has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30 transition-colors duration-state-change"
                >
                  <input
                    type="checkbox"
                    name="amenities"
                    value={label}
                    defaultChecked={listing?.amenities.includes(label)}
                    className="w-4 h-4 rounded-sm accent-primary shrink-0"
                  />
                  <Icon name={icon} className="w-5 h-5 text-on-surface-variant shrink-0" strokeWidth={1.75} />
                  <span className="text-label-lg text-on-surface">{label}</span>
                </label>
              ))}
            </div>
            <p className="text-body-sm text-on-surface-variant">{preview.amenities} selected</p>
          </fieldset>

          {/* 4 Pricing */}
          <fieldset data-step={3} hidden={step !== 3} className={step === 3 ? STEP : "hidden"}>
            <legend className="sr-only">Pricing</legend>
            <StepHeading index={3} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <MoneyField
                id="listing-price"
                name="price"
                label="Price per night"
                required
                min={MIN_PRICE}
                max={MAX_PRICE}
                hint={`At least $${MIN_PRICE}. Similar cabins in your area: $240–$360.`}
                defaultValue={listing?.price}
              />
              <MoneyField
                id="listing-cleaning"
                name="cleaning_fee"
                label="Cleaning fee"
                max={MAX_PRICE}
                hint="Charged once per stay."
                defaultValue={listing?.cleaning_fee}
              />
            </div>
            <dl className={`${TILE} p-gutter-md flex flex-col gap-gutter-sm text-body-md`}>
              <div className="flex justify-between gap-gutter-md">
                <dt className="text-on-surface-variant">Guest pays per night</dt>
                <dd className="tabular-nums text-on-surface">${preview.price}</dd>
              </div>
              <div className="flex justify-between gap-gutter-md">
                <dt className="text-on-surface-variant">Host service fee ({HOST_FEE * 100}%)</dt>
                <dd className="tabular-nums text-on-surface">−{money(fee)}</dd>
              </div>
              <div className="flex justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant text-title-sm text-on-surface">
                <dt>You earn per night</dt>
                <dd className="tabular-nums">{money(preview.price - fee)}</dd>
              </div>
            </dl>
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="text-label-md text-on-surface-variant mb-gutter-sm">How guests book</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {BOOKING_MODES.map((m) => (
                  <ChoiceTile
                    key={m.value}
                    name="booking_mode"
                    choice={m}
                    defaultChecked={(listing?.booking_mode ?? "request") === m.value}
                  />
                ))}
              </div>
            </fieldset>
          </fieldset>

          {/* 5 Booking rules */}
          <fieldset data-step={4} hidden={step !== 4} className={step === 4 ? STEP : "hidden"}>
            <legend className="sr-only">Booking rules</legend>
            <StepHeading index={4} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <SelectField
                id="listing-checkin"
                name="check_in_time"
                label="Check-in after"
                options={CHECK_IN_TIMES}
                defaultValue={listing?.check_in_time ?? "3:00 PM"}
              />
              <SelectField
                id="listing-checkout"
                name="check_out_time"
                label="Checkout by"
                options={CHECK_OUT_TIMES}
                defaultValue={listing?.check_out_time ?? "11:00 AM"}
              />
              <SelectField
                id="listing-min-nights"
                name="min_nights"
                label="Minimum stay"
                options={MIN_NIGHTS.map(nights)}
                defaultValue={nights(listing?.min_nights ?? 2)}
              />
            </div>
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="text-label-md text-on-surface-variant mb-gutter-sm">
                Cancellation policy
                <span className="text-error" aria-hidden="true"> *</span>
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                {CANCEL_POLICIES.map((c, i) => (
                  <ChoiceTile
                    key={c.value}
                    name="cancellation_policy"
                    choice={c}
                    required
                    defaultChecked={listing ? listing.cancellation_policy === c.value : i === 0}
                  />
                ))}
              </div>
            </fieldset>
            <TextAreaField
              id="listing-rules"
              name="house_rules"
              label="House rules"
              rows={4}
              maxLength={2000}
              placeholder="Quiet hours after 10 PM. No smoking. Pets welcome with a $50 fee…"
              defaultValue={listing?.house_rules ?? ""}
            />
          </fieldset>

          {/* 6 Availability */}
          <fieldset data-step={5} hidden={step !== 5} className={step === 5 ? STEP : "hidden"}>
            <legend className="sr-only">Availability</legend>
            <StepHeading index={5} />
            <AvailabilityStep listing={listing} showWeekdayError={weekdayError} />
          </fieldset>

          {/* 7 Photos */}
          <fieldset data-step={6} hidden={step !== 6} className={step === 6 ? STEP : "hidden"}>
            <legend className="sr-only">Photos</legend>
            <StepHeading index={6} />
            <label
              htmlFor="listing-photos"
              data-drag={drag}
              onDragOver={(e) => {
                e.preventDefault()
                setDrag(true)
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDrag(false)
                addPhotos(e.dataTransfer.files)
              }}
              className="flex flex-col items-center justify-center gap-gutter-sm min-h-48 p-gutter-xl rounded-md border-2 border-dashed border-outline-variant bg-surface-low text-center cursor-pointer hover:border-primary data-[drag=true]:border-primary data-[drag=true]:bg-primary-subtle transition-colors duration-state-change"
            >
              <span className="w-12 h-12 rounded-full bg-surface-lowest text-primary inline-flex items-center justify-center shadow-sm">
                <Icon name="upload" className="w-6 h-6" strokeWidth={1.75} />
              </span>
              <span className="text-title-sm text-on-surface">
                {uploading ? `Uploading ${plural(uploading, "photo")}…` : "Drag photos here or browse"}
              </span>
              <span className="text-body-sm text-on-surface-variant">
                JPG, PNG or WebP, up to 20 MB each. The first photo is the cover.
              </span>
              <input
                ref={fileRef}
                id="listing-photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={busy}
                onChange={(e) => addPhotos(e.currentTarget.files)}
                className="sr-only"
              />
            </label>
            {photos.length > 0 && (
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm" data-testid="listing-photos">
                {photos.map((photo, i) => (
                  <li key={photo.id} className="relative aspect-[4/3] rounded-md overflow-hidden bg-surface-container">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {i === 0 && (
                      <span className={`absolute top-gutter-xs left-gutter-xs ${BADGE.base} ${BADGE.neutral}`}>
                        Cover
                      </span>
                    )}
                    <div className="absolute bottom-gutter-xs right-gutter-xs flex gap-gutter-xs">
                      {i > 0 && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setPhotoOrder([photo.id, ...photos.filter((p) => p.id !== photo.id).map((p) => p.id)])
                          }
                          aria-label={`Make photo ${i + 1} the cover`}
                          className={`${BTN.icon} w-9 h-9 disabled:opacity-50`}
                        >
                          <Icon name="star" className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setPhotoOrder(photos.filter((p) => p.id !== photo.id).map((p) => p.id))}
                        aria-label={`Remove photo ${i + 1}`}
                        className={`${BTN.icon} w-9 h-9 text-error disabled:opacity-50`}
                      >
                        <Icon name="x" className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-body-sm text-on-surface-variant">
              {plural(photos.length, "photo")} of up to {MAX_PHOTOS}.
            </p>
          </fieldset>

          {error && (
            <FormAlert tone="error" title="Not saved" data-testid="listing-error">
              {error}
            </FormAlert>
          )}

          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-lg border-t border-outline-variant">
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={busy}
              className={`${BTN.secondary} ${step === 0 ? "invisible" : ""}`}
            >
              <Icon name="arrowLeft" className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={busy}
              aria-busy={pending}
              className={`${BTN.primary} disabled:opacity-60`}
              data-testid="listing-next"
            >
              <span>
                {pending
                  ? "Saving…"
                  : last
                    ? live
                      ? "Save changes"
                      : "Submit for review"
                    : `Next: ${LISTING_STEPS[step + 1].label}`}
              </span>
              <Icon name={last ? (live ? "check" : "send") : "arrowRight"} className="w-4 h-4" />
            </button>
          </div>
        </form>

        <PreviewCard preview={preview} cover={photos[0]?.url ?? null} status={listing?.status ?? "draft"} />
      </div>
    </div>
  )
}
