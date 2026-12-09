import { availableNights, filterStays, toStayDetail } from "../stays"

const listing = (id: string, over: Record<string, unknown> = {}) =>
  ({
    id,
    property_type: "cottage",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    city: "Big Sur",
    province: "CA",
    amenities: ["Hot tub", "Wi-Fi"],
    booking_mode: "request",
    min_nights: 2,
    photos: [{ id: "f1", url: "https://example.com/1.jpg" }],
    hosted_weekdays: null,
    booking_window_months: 6,
    advance_notice_days: 1,
    availability_exceptions: [],
    product: {
      id: `prod_${id}`,
      title: `Stay ${id}`,
      description: "A quiet cabin in the redwoods",
      handle: `stay-${id}`,
      status: "published",
      created_at: "2026-11-01T00:00:00.000Z",
      variants: [{ id: "v", prices: [{ amount: 300, currency_code: "usd" }] }],
    },
    ...over,
  }) as never

const product = (over: Record<string, unknown>, price = 300) => ({
  id: "p",
  title: "Pinewood A-Frame",
  description: "",
  handle: "pinewood",
  status: "published",
  created_at: "2026-11-02T00:00:00.000Z",
  variants: [{ id: "v", prices: [{ amount: price, currency_code: "usd" }] }],
  ...over,
})

const TODAY = "2026-12-09"
const base = { sort: "recommended" as const }

describe("filterStays", () => {
  it("returns only published listings with a price", () => {
    const stays = filterStays(
      [
        listing("a"),
        listing("b", { product: product({ status: "proposed" }) }),
        listing("c", { product: { ...product({}), variants: [] } }),
      ],
      base,
      TODAY
    )
    expect(stays.map((s) => s.id)).toEqual(["a"])
    expect(stays[0]).not.toHaveProperty("address_1")
  })

  it("matches the query against title, city and full state name", () => {
    const list = [
      listing("a"),
      listing("b", { city: "Asheville", province: "NC", product: product({}) }),
    ]
    expect(filterStays(list, { ...base, q: "california" }, TODAY).map((s) => s.id)).toEqual(["a"])
    expect(filterStays(list, { ...base, q: "Pinewood, North Carolina" }, TODAY).map((s) => s.id)).toEqual(["b"])
    expect(filterStays(list, { ...base, q: "Sedona" }, TODAY)).toEqual([])
  })

  it("filters by type, price, guests, amenities and instant book", () => {
    const list = [
      listing("a"),
      listing("b", {
        property_type: "glamping",
        guests: 2,
        amenities: ["Pet-friendly"],
        booking_mode: "instant",
        product: product({}, 210),
      }),
    ]
    const ids = (params: Record<string, unknown>) =>
      filterStays(list, { ...base, ...params }, TODAY).map((s) => s.id)

    expect(ids({ type: "glamping" })).toEqual(["b"])
    expect(ids({ max_price: 250 })).toEqual(["b"])
    expect(ids({ guests: 3 })).toEqual(["a"])
    expect(ids({ amenities: ["Hot tub", "Wi-Fi"] })).toEqual(["a"])
    expect(ids({ instant: true })).toEqual(["b"])
  })

  it("keeps stays bookable for every night of the dates", () => {
    const list = [
      listing("a"),
      listing("b", {
        availability_exceptions: [
          { start_date: "2026-12-20", end_date: "2026-12-20", type: "unavailable" },
        ],
      }),
      listing("c", { min_nights: 3 }),
    ]
    const ids = filterStays(
      list,
      { ...base, check_in: "2026-12-19", check_out: "2026-12-21" },
      TODAY
    ).map((s) => s.id)
    expect(ids).toEqual(["a"])
  })

  it("sorts by price", () => {
    const list = [
      listing("a"),
      listing("b", { product: product({}, 150) }),
      listing("c", { product: product({}, 450) }),
    ]
    expect(filterStays(list, { sort: "price-asc" }, TODAY).map((s) => s.price)).toEqual([150, 300, 450])
    expect(filterStays(list, { sort: "price-desc" }, TODAY).map((s) => s.price)).toEqual([450, 300, 150])
  })
})

describe("toStayDetail", () => {
  const detail = (over: Record<string, unknown> = {}) =>
    listing("a", {
      cleaning_fee: 65,
      check_in_time: "3:00 PM",
      check_out_time: "11:00 AM",
      cancellation_policy: "moderate",
      house_rules: null,
      booking_window_months: 3,
      advance_notice_days: 1,
      customer: {
        first_name: "Elena",
        last_name: "Vance",
        email: "elena@example.com",
        metadata: { avatar_url: "https://example.com/elena.jpg" },
        created_at: "2024-05-01T00:00:00.000Z",
      },
      ...over,
    })

  it("shows the host's public profile, never the email", () => {
    const stay = toStayDetail(detail(), TODAY)!
    expect(stay.host).toEqual({
      name: "Elena V.",
      first_name: "Elena",
      initials: "EV",
      avatar_url: "https://example.com/elena.jpg",
      member_since: 2024,
    })
    expect(JSON.stringify(stay)).not.toContain("elena@example.com")
    expect(stay.cleaning_fee).toBe(65)
    expect(stay.photos).toEqual(["https://example.com/1.jpg"])
  })

  it("hides stays that are not published", () => {
    const draft = detail({
      product: { ...(detail() as any).product, status: "draft" },
    })
    expect(toStayDetail(draft, TODAY)).toBeNull()
  })

  it("lists bookable nights after the notice and inside the window", () => {
    const nights = toStayDetail(
      detail({
        availability_exceptions: [
          { start_date: "2026-12-20", end_date: "2026-12-21", type: "unavailable" },
        ],
      }),
      "2026-12-10"
    )!.available_nights
    expect(nights[0]).toBe("2026-12-11")
    expect(nights).not.toContain("2026-12-20")
    expect(nights).not.toContain("2026-12-21")
    expect(nights.at(-1)).toBe("2027-03-09")
  })
})

describe("availableNights", () => {
  it("keeps only hosted weekdays", () => {
    const nights = availableNights(
      {
        hosted_weekdays: [5, 6],
        booking_window_months: 3,
        advance_notice_days: 0,
        exceptions: [],
      },
      "2026-12-07"
    )
    expect(nights.slice(0, 2)).toEqual(["2026-12-11", "2026-12-12"])
  })
})
