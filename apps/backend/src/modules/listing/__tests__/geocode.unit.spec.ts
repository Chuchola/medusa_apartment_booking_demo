import { geocodeArea, offsetFor } from "../geocode"

const reply = (body: unknown, ok = true) =>
  Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response)

const area = { city: "Big Sur", province: "CA", postal_code: "93920" }

describe("geocodeArea", () => {
  it("looks up city, state and ZIP but never a street", async () => {
    const fetchImpl = jest.fn(() => reply([{ lat: "36.27", lon: "-121.81" }]))
    const found = await geocodeArea(
      { ...area, address_1: "1 Secret Rd" } as never,
      { fetchImpl: fetchImpl as never, url: "https://geo.test/search" }
    )

    expect(found).toEqual({ latitude: 36.27, longitude: -121.81 })
    const url = new URL((fetchImpl.mock.calls[0] as unknown[])[0] as string)
    expect(url.searchParams.get("city")).toBe("Big Sur")
    expect(url.searchParams.get("state")).toBe("CA")
    expect(url.searchParams.get("postalcode")).toBe("93920")
    expect(url.search).not.toContain("Secret")
  })

  it("retries without the ZIP, then gives up with null", async () => {
    const fetchImpl = jest
      .fn()
      .mockImplementationOnce(() => reply([]))
      .mockImplementationOnce(() => reply([{ lat: "1", lon: "2" }]))
    expect(
      await geocodeArea(area, { fetchImpl, url: "https://geo.test/search" })
    ).toEqual({ latitude: 1, longitude: 2 })
    expect(fetchImpl).toHaveBeenCalledTimes(2)

    const failing = jest.fn(() => Promise.reject(new Error("offline")))
    expect(
      await geocodeArea(area, { fetchImpl: failing as never, url: "https://geo.test/search" })
    ).toBeNull()
  })

  it("does nothing when lookups are off or there is no area", async () => {
    const fetchImpl = jest.fn()
    expect(await geocodeArea(area, { fetchImpl, url: "off" })).toBeNull()
    expect(
      await geocodeArea(
        { city: null, province: "CA", postal_code: null },
        { fetchImpl, url: "https://geo.test/search" }
      )
    ).toBeNull()
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})

describe("offsetFor", () => {
  it("moves a pin under ~1 km, the same way every time", () => {
    const at = { latitude: 36.27, longitude: -121.81 }
    const a = offsetFor("lst_a", at)
    expect(offsetFor("lst_a", at)).toEqual(a)
    expect(offsetFor("lst_b", at)).not.toEqual(a)
    expect(Math.abs(a.latitude - at.latitude)).toBeLessThanOrEqual(0.009)
    expect(Math.abs(a.longitude - at.longitude)).toBeLessThanOrEqual(0.009)
  })
})
