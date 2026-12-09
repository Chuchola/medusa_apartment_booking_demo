import { WEEKDAYS, type ExceptionType } from "./constants"

// Availability rules shared by the API and, later, booking. Dates are
// calendar days as "YYYY-MM-DD" strings: each one is a night, and they compare
// in date order as plain strings.

export type AvailabilityRules = {
  // null: every night
  hosted_weekdays: number[] | null
  booking_window_months: number
  advance_notice_days: number
  exceptions: { start_date: string; end_date: string; type: ExceptionType }[]
}

export type NightState =
  // Bookable
  | "available"
  | "open_by_exception"
  // Not bookable
  | "closed_by_exception"
  | "not_hosted"
  | "too_soon"
  | "past"
  | "beyond_window"

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// A real calendar day in "YYYY-MM-DD" form (rejects "2026-02-30")
export const isIsoDate = (value: string) => {
  if (!ISO_DATE.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

const toDate = (day: string) => new Date(`${day}T00:00:00Z`)
const toDay = (date: Date) => date.toISOString().slice(0, 10)

export const addDays = (day: string, days: number) => {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  return toDay(date)
}

// The same day `months` later; a missing day (Jan 31 + 1 month) rolls over,
// as the wizard's calendar does
export const addMonths = (day: string, months: number) => {
  const date = toDate(day)
  date.setUTCMonth(date.getUTCMonth() + months)
  return toDay(date)
}

export const todayIso = (now = new Date()) => toDay(now)

export const weekday = (day: string) => toDate(day).getUTCDay()

// Nights in an inclusive range
export const nightCount = (start: string, end: string) =>
  Math.round((toDate(end).getTime() - toDate(start).getTime()) / 864e5) + 1

// The first pair of ranges that share a night, if any
export const findOverlap = <T extends { start_date: string; end_date: string }>(
  ranges: T[]
): [T, T] | null => {
  const sorted = [...ranges].sort((a, b) =>
    a.start_date < b.start_date ? -1 : a.start_date > b.start_date ? 1 : 0
  )
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start_date <= sorted[i - 1].end_date) {
      return [sorted[i - 1], sorted[i]]
    }
  }
  return null
}

// Whether a guest can book the night of `day`, and why not. `today` is the
// host's today; guests can book from today + notice up to the night before
// today + window.
export const nightState = (
  day: string,
  rules: AvailabilityRules,
  today = todayIso()
): NightState => {
  if (day < today) {
    return "past"
  }
  if (day >= addMonths(today, rules.booking_window_months)) {
    return "beyond_window"
  }
  if (day < addDays(today, rules.advance_notice_days)) {
    return "too_soon"
  }
  const exception = rules.exceptions.find(
    (e) => e.start_date <= day && day <= e.end_date
  )
  if (exception) {
    return exception.type === "available"
      ? "open_by_exception"
      : "closed_by_exception"
  }
  const hosted = rules.hosted_weekdays ?? [...WEEKDAYS]
  return hosted.includes(weekday(day)) ? "available" : "not_hosted"
}

export const isBookable = (state: NightState) =>
  state === "available" || state === "open_by_exception"
