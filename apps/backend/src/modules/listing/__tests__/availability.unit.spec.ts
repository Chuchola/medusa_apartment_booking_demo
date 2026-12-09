import {
  addMonths,
  findOverlap,
  isBookable,
  isIsoDate,
  nightCount,
  nightState,
  type AvailabilityRules,
} from "../availability"

// Thursday
const TODAY = "2026-11-05"

const rules = (over: Partial<AvailabilityRules> = {}): AvailabilityRules => ({
  // Sun, Mon, Thu, Fri, Sat
  hosted_weekdays: [0, 1, 4, 5, 6],
  booking_window_months: 6,
  advance_notice_days: 1,
  exceptions: [],
  ...over,
})

describe("listing availability", () => {
  it("reads calendar days", () => {
    expect(isIsoDate("2026-12-24")).toBe(true)
    expect(isIsoDate("2026-02-30")).toBe(false)
    expect(isIsoDate("2026-12-24T00:00:00Z")).toBe(false)
    expect(nightCount("2026-12-24", "2026-12-26")).toBe(3)
    expect(nightCount("2026-12-24", "2026-12-24")).toBe(1)
    expect(addMonths("2026-11-05", 6)).toBe("2027-05-05")
  })

  it("follows the weekly nights", () => {
    expect(nightState("2026-11-08", rules(), TODAY)).toBe("available") // Sun
    expect(nightState("2026-11-10", rules(), TODAY)).toBe("not_hosted") // Tue
    expect(nightState("2026-11-10", rules({ hosted_weekdays: null }), TODAY)).toBe(
      "available"
    )
  })

  it("keeps the notice, the past and the booking window closed", () => {
    expect(nightState("2026-11-04", rules(), TODAY)).toBe("past")
    expect(nightState("2026-11-05", rules(), TODAY)).toBe("too_soon")
    expect(nightState("2026-11-05", rules({ advance_notice_days: 0 }), TODAY)).toBe(
      "available"
    )
    expect(nightState("2026-11-06", rules(), TODAY)).toBe("available")
    expect(nightState("2027-05-04", rules(), TODAY)).toBe("not_hosted") // Tue, last night
    expect(nightState("2027-05-05", rules(), TODAY)).toBe("beyond_window")
  })

  it("lets exceptions override the weekly nights", () => {
    const withExceptions = rules({
      exceptions: [
        { start_date: "2026-11-26", end_date: "2026-11-27", type: "unavailable" },
        { start_date: "2026-12-29", end_date: "2026-12-31", type: "available" },
      ],
    })
    expect(nightState("2026-11-26", withExceptions, TODAY)).toBe("closed_by_exception")
    expect(nightState("2026-11-27", withExceptions, TODAY)).toBe("closed_by_exception")
    expect(nightState("2026-11-28", withExceptions, TODAY)).toBe("available")
    // Tue and Wed, not hosted weekly
    expect(nightState("2026-12-29", withExceptions, TODAY)).toBe("open_by_exception")
    expect(nightState("2026-12-30", withExceptions, TODAY)).toBe("open_by_exception")
    expect(isBookable("open_by_exception")).toBe(true)
    expect(isBookable("closed_by_exception")).toBe(false)
  })

  it("finds ranges that share a night", () => {
    const a = { start_date: "2026-12-24", end_date: "2026-12-26" }
    const b = { start_date: "2026-12-26", end_date: "2026-12-28" }
    const c = { start_date: "2026-12-27", end_date: "2026-12-27" }
    expect(findOverlap([b, a])).toEqual([a, b])
    expect(findOverlap([a, c])).toBeNull()
  })
})
