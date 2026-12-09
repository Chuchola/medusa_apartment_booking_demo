"use client"

import { DayPicker, type ChevronProps, type DateRange } from "@daypicker/react"
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react"
import { useState } from "react"

import Icon from "@modules/layout/components/icon"
import { BTN, CARD } from "@modules/layout/site-map"

import { MAX_NIGHTS, addDays, formatDay, nightsInARow, plural } from "../data"

// Days are calendar days ("2026-12-24"). DayPicker works with local Dates, so
// a day becomes local midnight and back, never through UTC.
const toLocal = (day: string) => {
  const [y, m, d] = day.split("-").map(Number)
  return new Date(y, m - 1, d)
}

const toDay = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")

// DayPicker marks a month it can't move to with aria-disabled
const NAV_BUTTON = `${BTN.icon} aria-disabled:opacity-40 aria-disabled:cursor-default aria-disabled:hover:bg-surface-lowest`

const CLASS_NAMES = {
  root: "relative",
  months: "flex flex-col",
  month: "flex flex-col gap-gutter-sm",
  month_caption: "flex items-center justify-center h-10",
  caption_label: "text-title-sm text-on-surface",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between z-10",
  button_previous: NAV_BUTTON,
  button_next: NAV_BUTTON,
  month_grid: "w-full border-collapse",
  weekday: "h-8 text-label-sm font-normal text-on-surface-variant",
  day: "p-0 py-0.5 text-center",
  day_button:
    "w-full h-10 rounded text-label-lg tabular-nums text-on-surface inline-flex items-center justify-center hover:bg-primary-subtle transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
}

// Modifier classes land on the day cell, so they style its button. The
// middle of the range is a band; its ends are solid. While checkout is being
// picked, the band runs to the day under the pointer (preview).
const RANGE_END = "[&>button]:bg-primary [&>button]:text-on-primary [&>button:hover]:bg-primary-hover"
const BAND = "bg-primary-subtle"
const MODIFIER_CLASS_NAMES = {
  range_middle: `${BAND} [&>button]:rounded-none`,
  range_start: `${BAND} rounded-l ${RANGE_END}`,
  range_end: `${BAND} rounded-r ${RANGE_END}`,
  // DayPicker sets no range_start before the range has an end
  pick_start: RANGE_END,
  preview: `${BAND} [&>button]:rounded-none`,
  preview_start: `${BAND} rounded-l`,
  preview_end: `${BAND} rounded-r ${RANGE_END}`,
  disabled:
    "[&>button]:text-on-surface-variant/40 [&>button]:line-through [&>button]:cursor-default [&>button:hover]:bg-transparent",
  today: "[&>button]:ring-1 [&>button]:ring-inset [&>button]:ring-outline-variant",
  outside: "invisible",
}

function Chevron({ orientation, className }: ChevronProps) {
  return (
    <Icon
      name={orientation === "left" ? "chevronLeft" : "chevronRight"}
      className={`w-5 h-5 ${className ?? ""}`}
    />
  )
}

type Props = {
  // Days a stay can start on (at least the minimum stay of open nights)
  days: string[]
  nights: Set<string>
  minNights: number
  checkIn: string
  length: number
  onChange: (checkIn: string, nights: number) => void
}

// "Jan 5 – Jan 9, 2027", or "Dec 30, 2026 – Jan 2, 2027" across a year
const rangeLabel = (from: string, to: string) =>
  `${formatDay(from, { year: from.slice(0, 4) !== to.slice(0, 4) })} – ${formatDay(to)}`

// Dates field of the reserve card: one button that opens a month calendar in
// DayPicker's range mode (daypicker.dev/selections/range-mode).
export default function StayDatesPicker(props: Props) {
  const { checkIn, length } = props

  return (
    <Popover className="relative">
      <PopoverButton
        className="relative w-full flex flex-col text-left px-gutter-lg py-gutter-sm pr-10 rounded-t focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
        data-testid="dates-button"
      >
        <span className="text-label-md text-on-surface-variant">Dates</span>
        <span className="text-label-lg text-on-surface" data-testid="dates-value">
          {checkIn ? rangeLabel(checkIn, addDays(checkIn, length)) : "Add dates"}
        </span>
        <Icon
          name="calendar"
          className="w-4 h-4 text-on-surface-variant absolute right-gutter-lg top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
        />
      </PopoverButton>
      <PopoverPanel
        anchor={{ to: "bottom start", gap: 8, padding: 12 }}
        className={`${CARD} z-40 w-[var(--button-width)] p-gutter-md shadow-lg focus:outline-none`}
        data-testid="dates-calendar"
      >
        {({ close }) => <RangeCalendar {...props} onDone={close} />}
      </PopoverPanel>
    </Popover>
  )
}

const nightsBetween = (from: Date, to: Date) =>
  Math.round((to.getTime() - from.getTime()) / 86_400_000)

// Lives only while the panel is open, so a half-picked range is dropped on
// close and the chosen dates stay as they were.
function RangeCalendar({
  days,
  nights,
  minNights,
  checkIn,
  length,
  onChange,
  onDone,
}: Props & { onDone: () => void }) {
  const [range, setRange] = useState<DateRange | undefined>(() =>
    checkIn ? { from: toLocal(checkIn), to: toLocal(addDays(checkIn, length)) } : undefined
  )
  // Set when the picked range ran over a closed night
  const [closed, setClosed] = useState(false)
  // Day under the pointer (or keyboard focus) while checkout is being picked
  const [hovered, setHovered] = useState<Date | undefined>()

  const first = days.length ? toLocal(days[0]) : undefined
  const last = days.length ? toLocal(addDays(days[days.length - 1], MAX_NIGHTS)) : undefined

  // A day can be in a stay as a night (open) or as checkout (the night before
  // is open); any other day is closed, and excludeDisabled restarts a range
  // that runs over one
  const disabled = (date: Date) => {
    const day = toDay(date)
    return !nights.has(day) && !nights.has(addDays(day, -1))
  }

  const select = (next: DateRange | undefined, trigger: Date) => {
    setClosed(false)
    if (next?.from && next.to) {
      const from = toDay(next.from)
      const n = nightsBetween(next.from, next.to)
      // A checkout-only day can still sit inside the range: every night must be open
      if (nightsInARow(nights, from) >= n) {
        onChange(from, n)
        onDone()
        return
      }
      setClosed(true)
      setRange({ from: trigger, to: undefined })
      return
    }
    setRange(next)
  }

  const from = range?.from
  const to = range?.to
  const picking = !!from && !to

  // A checkout the pointer is on, if the stay up to it would be bookable
  const previewNights = picking && hovered ? nightsBetween(from, hovered) : 0
  const preview =
    previewNights >= minNights && nightsInARow(nights, toDay(from!)) >= previewNights
      ? hovered
      : undefined

  const hint = closed
    ? "Those dates include a night the host hasn't opened. Pick check-in again."
    : picking
      ? preview
        ? `${rangeLabel(toDay(from), toDay(preview))}, ${plural(previewNights, "night")}`
        : `Check-in ${formatDay(toDay(from), { year: false })}. Pick checkout, at least ${plural(minNights, "night")} later.`
      : from && to
        ? `${rangeLabel(toDay(from), toDay(to))}, ${plural(nightsBetween(from, to), "night")}`
        : `Pick check-in, then checkout. Minimum stay ${plural(minNights, "night")}.`

  const footer = (
    <p
      className="pt-gutter-sm mt-gutter-xs border-t border-outline-variant text-body-sm text-on-surface-variant"
      data-testid="dates-hint"
    >
      {hint}
    </p>
  )

  return (
    <DayPicker
      mode="range"
      min={minNights}
      max={MAX_NIGHTS}
      excludeDisabled
      resetOnSelect
      selected={range}
      onSelect={select}
      disabled={disabled}
      defaultMonth={from ?? first}
      startMonth={first}
      endMonth={last}
      classNames={CLASS_NAMES}
      modifiers={
        picking
          ? {
              pick_start: from,
              ...(preview && {
                preview: { after: from, before: preview },
                preview_start: from,
                preview_end: preview,
              }),
            }
          : undefined
      }
      modifiersClassNames={MODIFIER_CLASS_NAMES}
      onDayMouseEnter={(date) => setHovered(date)}
      onDayFocus={(date) => setHovered(date)}
      components={{ Chevron }}
      footer={footer}
    />
  )
}
