"use client"

// Wizard step 6, ported from design/pug/components/listing/wizard.pug: the
// nights hosted every week, how far ahead guests can book, the notice needed,
// and exceptions (date ranges that open or close nights against the weekly
// ones), shown together on a month calendar. Everything is sent with the
// step through the named fields below; the exception form's fields belong to
// no form, so they stay out of the wizard's form data and checks.
import { useEffect, useMemo, useRef, useState } from "react"

import type { AvailabilityException, Listing } from "@lib/data/listings"
import { FIELD } from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { BTN, CARD, TILE } from "@modules/layout/site-map"

import {
  ADVANCE_NOTICE,
  BOOKING_WINDOWS,
  MAX_EXCEPTION_NOTE,
  MAX_EXCEPTIONS,
  WEEKDAYS,
} from "../data"
import { ChoiceTile } from "./wizard-fields"

// Dates are calendar days ("2026-12-24") in the host's time zone
type Exception = AvailabilityException & { key: number }

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const SHORT = MONTHS.map((m) => m.slice(0, 3))
// Fields of the exception form name this form, which doesn't exist
const NO_FORM = "listing-exception"

const pad = (n: number) => String(n).padStart(2, "0")
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parse = (day: string) => new Date(`${day}T00:00:00`)
const today = () => iso(new Date())
const nightsIn = (e: { start_date: string; end_date: string }) =>
  Math.round((parse(e.end_date).getTime() - parse(e.start_date).getTime()) / 864e5) + 1
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

// First day after the booking window: today + months
const windowEnd = (months: number) => {
  const d = parse(today())
  return iso(new Date(d.getFullYear(), d.getMonth() + months, d.getDate()))
}

const rangeLabel = ({ start_date, end_date }: { start_date: string; end_date: string }) => {
  const a = parse(start_date)
  const b = parse(end_date)
  if (start_date === end_date) return `${SHORT[a.getMonth()]} ${a.getDate()}, ${a.getFullYear()}`
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear())
    return `${SHORT[a.getMonth()]} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`
  return `${SHORT[a.getMonth()]} ${a.getDate()} – ${SHORT[b.getMonth()]} ${b.getDate()}, ${b.getFullYear()}`
}

type DayState = "open" | "extra" | "blocked" | "closed" | "off"

const DAY_CLASS: Record<DayState, string> = {
  open: "bg-surface-lowest border border-outline-variant text-on-surface hover:border-primary",
  extra: "bg-success-soft border border-success/30 text-success hover:border-success",
  blocked: "bg-error-container border border-error/30 text-error line-through hover:border-error",
  closed: "bg-surface-container border border-transparent text-on-surface-variant hover:border-primary",
  off: "bg-surface-container border border-transparent text-outline opacity-50 cursor-default",
}

const DAY_LABEL: Record<DayState, string> = {
  open: "available",
  extra: "open by exception",
  blocked: "closed by exception",
  closed: "not hosted that weekday",
  off: "past or beyond the booking window",
}

const LEGEND: [string, string][] = [
  ["border border-outline-variant bg-surface-lowest", "Available"],
  ["bg-success-soft border border-success/30", "Open by exception"],
  ["bg-error-container border border-error/30", "Closed by exception"],
  ["bg-surface-container", "Not hosted that weekday"],
  ["bg-surface-container opacity-50", "Past or beyond window"],
]

function Select({
  id,
  name,
  label,
  hint,
  options,
  value,
  onChange,
}: {
  id: string
  name: string
  label: string
  hint: string
  options: [number, string][]
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="text-label-md text-on-surface-variant">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-describedby={`${id}-hint`}
          className={`${FIELD} appearance-none pr-10`}
        >
          {options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="w-4 h-4 text-on-surface-variant absolute right-gutter-md top-1/2 -translate-y-1/2 pointer-events-none"
        />
      </div>
      <p id={`${id}-hint`} className="text-body-sm text-on-surface-variant">
        {hint}
      </p>
    </div>
  )
}

export default function AvailabilityStep({
  listing,
  showWeekdayError,
}: {
  listing: Listing | null
  // "Next" was pressed with no weekday picked
  showWeekdayError: boolean
}) {
  const [weekdays, setWeekdays] = useState<number[]>(
    listing?.hosted_weekdays ?? [0, 1, 2, 3, 4, 5, 6]
  )
  const [months, setMonths] = useState(listing?.booking_window_months ?? 6)
  const [notice, setNotice] = useState(listing?.advance_notice_days ?? 1)
  // Exceptions that already ended are left out, so saving drops them
  const [exceptions, setExceptions] = useState<Exception[]>(() =>
    (listing?.availability_exceptions ?? [])
      .filter((e) => e.end_date >= today())
      .map((e, i) => ({ ...e, key: i + 1 }))
  )
  // Keys for new exceptions; a ref, so taps in quick succession never share one
  const seq = useRef(exceptions.length)
  const [shown, setShown] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [flashed, setFlashed] = useState<number | null>(null)

  // The add-an-exception form
  const [adding, setAdding] = useState(false)
  const [type, setType] = useState<Exception["type"]>("unavailable")
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)

  const now = today()
  const closesOn = windowEnd(months)
  const lastNight = iso(new Date(parse(closesOn).getTime() - 864e5))

  useEffect(() => {
    if (flashed === null) return
    const timer = setTimeout(() => setFlashed(null), 900)
    return () => clearTimeout(timer)
  }, [flashed])

  const sorted = useMemo(
    () => [...exceptions].sort((a, b) => (a.start_date < b.start_date ? -1 : 1)),
    [exceptions]
  )
  const covering = (day: string) =>
    exceptions.find((e) => e.start_date <= day && day <= e.end_date) ?? null

  const add = (e: Omit<Exception, "key">) => {
    const key = ++seq.current
    setExceptions((list) => [...list, { ...e, key }])
    return key
  }

  const flash = (key: number) => {
    setFlashed(key)
    document
      .querySelector(`[data-exc-key="${key}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }

  // A tap on a night: a one-night exception, or removes one. A night in a
  // longer range points at that range in the list.
  const tap = (day: string) => {
    const e = covering(day)
    if (e && e.start_date === e.end_date) {
      setExceptions((list) => list.filter((x) => x.key !== e.key))
      return
    }
    if (e) {
      flash(e.key)
      return
    }
    if (exceptions.length >= MAX_EXCEPTIONS) return
    const hosted = weekdays.includes(parse(day).getDay())
    add({ start_date: day, end_date: day, type: hosted ? "unavailable" : "available", note: null })
  }

  const clearForm = () => {
    setType("unavailable")
    setStart("")
    setEnd("")
    setNote("")
    setError(null)
  }

  const save = () => {
    const last = end || start
    if (!start) return setError("Pick the first night.")
    if (last < start) return setError("The last night can't be before the first night.")
    if (start < now || last > lastNight)
      return setError(
        `Pick nights between ${rangeLabel({ start_date: now, end_date: now })} and ${rangeLabel({ start_date: lastNight, end_date: lastNight })}.`
      )
    const overlap = sorted.find((e) => e.start_date <= last && start <= e.end_date)
    if (overlap)
      return setError(
        `These nights overlap ${rangeLabel(overlap)}. Remove that exception first.`
      )
    if (exceptions.length >= MAX_EXCEPTIONS)
      return setError(`A listing can have up to ${MAX_EXCEPTIONS} exceptions.`)

    const key = add({ start_date: start, end_date: last, type, note: note.trim() || null })
    const first = parse(start)
    setShown(new Date(first.getFullYear(), first.getMonth(), 1))
    clearForm()
    setAdding(false)
    // Once the list has the new row
    setTimeout(() => flash(key))
  }

  // Calendar
  const firstMonth = (() => {
    const d = parse(now)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })()
  const nextMonth = new Date(shown.getFullYear(), shown.getMonth() + 1, 1)
  const daysInMonth = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(shown.getFullYear(), shown.getMonth(), i + 1)
    const key = iso(d)
    const e = covering(key)
    const state: DayState =
      key < now || key >= closesOn
        ? "off"
        : e
          ? e.type === "available"
            ? "extra"
            : "blocked"
          : weekdays.includes(d.getDay())
            ? "open"
            : "closed"
    return { key, n: i + 1, state, e }
  })

  let closedNights = 0
  let extraNights = 0
  exceptions.forEach((e) => {
    if (e.type === "available") extraNights += nightsIn(e)
    else closedNights += nightsIn(e)
  })
  const summary =
    closedNights || extraNights
      ? [
          closedNights ? `${plural(closedNights, "night")} closed` : "",
          extraNights ? plural(extraNights, "extra night") : "",
        ]
          .filter(Boolean)
          .join(" · ")
      : "Weekly nights only"

  const payload = JSON.stringify(
    sorted.map(({ start_date, end_date, type, note }) => ({ start_date, end_date, type, note }))
  )

  return (
    <>
      <fieldset className="flex flex-col gap-gutter-sm min-w-0" data-weekdays>
        <legend className="text-label-md text-on-surface-variant mb-gutter-sm">
          Nights you host every week
          <span className="text-error" aria-hidden="true"> *</span>
        </legend>
        <div className="grid grid-cols-7 gap-gutter-xs">
          {WEEKDAYS.map(([short, label], day) => (
            <label
              key={short}
              className="flex flex-col items-center justify-center min-h-12 rounded-md border border-outline-variant bg-surface-lowest cursor-pointer text-label-lg text-on-surface-variant hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-on-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30 transition-colors duration-state-change"
            >
              <input
                type="checkbox"
                name="hosted_weekdays"
                value={day}
                checked={weekdays.includes(day)}
                onChange={(e) =>
                  setWeekdays((list) =>
                    e.target.checked ? [...list, day].sort() : list.filter((d) => d !== day)
                  )
                }
                aria-label={label}
                className="sr-only"
              />
              <span>{short}</span>
            </label>
          ))}
        </div>
        {showWeekdayError && weekdays.length === 0 && (
          <p role="alert" className="flex items-center gap-gutter-sm text-body-sm text-error" data-testid="weekday-error">
            <Icon name="alert" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            Pick at least one night of the week.
          </p>
        )}
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <Select
          id="listing-window"
          name="booking_window_months"
          label="Guests can book up to"
          hint="How far ahead the calendar is open."
          options={BOOKING_WINDOWS}
          value={months}
          onChange={setMonths}
        />
        <Select
          id="listing-notice"
          name="advance_notice_days"
          label="Advance notice"
          hint="Time you need before a guest arrives."
          options={ADVANCE_NOTICE}
          value={notice}
          onChange={setNotice}
        />
      </div>

      <input type="hidden" name="availability_exceptions" value={payload} />

      {/* Calendar: weekly nights + exceptions, tap a night for a one-night exception */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
          <h3 className="text-title-sm text-on-surface">Calendar</h3>
          <p className="text-body-sm text-on-surface-variant" data-testid="calendar-summary">
            {summary}
          </p>
        </div>
        <p className="text-body-sm text-on-surface-variant text-pretty">
          Tap an open night to close it, or a night you don&apos;t usually host to open it. Each
          tap adds a one-night exception.
        </p>
        <div className={`${CARD} p-gutter-md flex flex-col gap-gutter-sm`}>
          <div className="flex items-center justify-between gap-gutter-md">
            <button
              type="button"
              aria-label="Previous month"
              disabled={shown <= firstMonth}
              onClick={() => setShown(new Date(shown.getFullYear(), shown.getMonth() - 1, 1))}
              className={`${BTN.icon} disabled:opacity-40`}
            >
              <Icon name="chevronLeft" className="w-5 h-5" />
            </button>
            <h4 aria-live="polite" className="text-title-sm text-on-surface">
              {MONTHS[shown.getMonth()]} {shown.getFullYear()}
            </h4>
            <button
              type="button"
              aria-label="Next month"
              disabled={iso(nextMonth) >= closesOn}
              onClick={() => setShown(nextMonth)}
              className={`${BTN.icon} disabled:opacity-40`}
            >
              <Icon name="chevronRight" className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-label-sm text-on-surface-variant" aria-hidden="true">
            {WEEKDAYS.map(([short]) => (
              <span key={short} className="py-1">
                {short.slice(0, 2)}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1" data-testid="calendar-days">
            {Array.from({ length: shown.getDay() }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {days.map(({ key, n, state, e }) => (
              <button
                key={key}
                type="button"
                data-date={key}
                data-state={state}
                disabled={state === "off"}
                onClick={() => tap(key)}
                title={e?.note ?? undefined}
                aria-label={`${MONTHS[shown.getMonth()]} ${n}, ${DAY_LABEL[state]}${e?.note ? ` (${e.note})` : ""}`}
                className={`h-10 sm:h-11 rounded text-label-lg tabular-nums inline-flex items-center justify-center transition-colors duration-state-change ${DAY_CLASS[state]} ${key === now ? "ring-2 ring-primary/40" : ""}`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-xs pt-gutter-sm border-t border-outline-variant text-label-sm text-on-surface-variant">
            {LEGEND.map(([cls, label]) => (
              <span key={label} className="inline-flex items-center gap-gutter-xs">
                <span className={`w-4 h-4 rounded-sm ${cls}`} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Exceptions: date ranges that override the weekly nights */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
            <h3 className="text-title-sm text-on-surface">Availability exceptions</h3>
            <p className="text-body-sm text-on-surface-variant">
              {exceptions.length ? plural(exceptions.length, "exception") : "None yet"}
            </p>
          </div>
          <p className="text-body-sm text-on-surface-variant text-pretty">
            Date ranges that override your weekly nights: close the cabin while you&apos;re
            away, or open extra nights for a holiday week.
          </p>
        </div>
        {sorted.length > 0 && (
          <ul className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant" data-testid="exception-list">
            {sorted.map((e) => {
              const open = e.type === "available"
              return (
                <li
                  key={e.key}
                  data-exc-key={e.key}
                  className={`flex items-center gap-gutter-md py-gutter-md rounded transition-colors duration-surface-enter ${flashed === e.key ? "bg-primary-subtle" : ""}`}
                >
                  <span
                    className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 ${open ? "bg-success-soft text-success" : "bg-error-container text-error"}`}
                  >
                    <Icon name={open ? "check" : "x"} className="w-5 h-5" strokeWidth={2} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-title-sm text-on-surface flex flex-wrap items-center gap-x-gutter-sm">
                      <span>{rangeLabel(e)}</span>
                      <span className="text-body-sm text-on-surface-variant tabular-nums">
                        {plural(nightsIn(e), "night")}
                      </span>
                    </p>
                    <p className="text-body-sm text-on-surface-variant truncate">
                      {open ? "Available" : "Not available"}
                      {e.note ? ` · ${e.note}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExceptions((list) => list.filter((x) => x.key !== e.key))}
                    aria-label={`Remove exception ${rangeLabel(e)}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:bg-surface-low hover:text-error shrink-0"
                  >
                    <Icon name="trash" className="w-5 h-5" strokeWidth={1.75} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <details
          className="group/exc"
          open={adding}
          onToggle={(e) => setAdding(e.currentTarget.open)}
        >
          <summary className={`list-none cursor-pointer w-fit ${BTN.secondary}`}>
            <Icon name="plus" className="w-4 h-4 group-open/exc:rotate-45 transition-transform" />
            <span>Add an exception</span>
          </summary>
          <div className={`mt-gutter-md ${TILE} p-gutter-md flex flex-col gap-gutter-md`}>
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="text-label-md text-on-surface-variant mb-gutter-sm">Type</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <ChoiceTile
                  name="exception_type"
                  form={NO_FORM}
                  choice={{ value: "unavailable", label: "Not available", text: "Close these nights, even if you usually host them.", icon: "x" }}
                  checked={type === "unavailable"}
                  onChange={() => setType("unavailable")}
                />
                <ChoiceTile
                  name="exception_type"
                  form={NO_FORM}
                  choice={{ value: "available", label: "Available", text: "Open these nights, even if you usually don't.", icon: "check" }}
                  checked={type === "available"}
                  onChange={() => setType("available")}
                />
              </div>
            </fieldset>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="exc-start" className="text-label-md text-on-surface-variant">
                  First night
                </label>
                <input
                  id="exc-start"
                  type="date"
                  form={NO_FORM}
                  min={now}
                  max={lastNight}
                  value={start}
                  onChange={(e) => {
                    const value = e.target.value
                    setStart(value)
                    if (!end || end < value) setEnd(value)
                    setError(null)
                  }}
                  className={FIELD}
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="exc-end" className="text-label-md text-on-surface-variant">
                  Last night
                </label>
                <input
                  id="exc-end"
                  type="date"
                  form={NO_FORM}
                  min={start || now}
                  max={lastNight}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  aria-describedby="exc-end-hint"
                  className={FIELD}
                />
                <p id="exc-end-hint" className="text-body-sm text-on-surface-variant">
                  Leave empty for a single night.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="exc-note" className="text-label-md text-on-surface-variant">
                Note<span className="text-outline"> (optional)</span>
              </label>
              <input
                id="exc-note"
                type="text"
                form={NO_FORM}
                maxLength={MAX_EXCEPTION_NOTE}
                placeholder="e.g. Family visit"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    save()
                  }
                }}
                aria-describedby="exc-note-hint"
                className={FIELD}
              />
              <p id="exc-note-hint" className="text-body-sm text-on-surface-variant">
                Only you see it.
              </p>
            </div>
            {error && (
              <p role="alert" className="flex items-center gap-gutter-sm text-body-sm text-error">
                <Icon name="alert" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{error}</span>
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  clearForm()
                  setAdding(false)
                }}
                className={BTN.ghost}
              >
                Cancel
              </button>
              <button type="button" onClick={save} className={BTN.primary}>
                Add exception
              </button>
            </div>
          </div>
        </details>
      </div>
    </>
  )
}
