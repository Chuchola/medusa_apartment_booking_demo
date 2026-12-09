// Map position of a listing's area. Only city, state and ZIP are looked up,
// never the street: guests see the approximate area until they book, and the
// host's address isn't sent to the geocoder. A small fixed offset per listing
// keeps neighbours in one town from sharing a pin.
//
// The geocoder is OpenStreetMap Nominatim by default (GEOCODER_URL overrides
// it; "off" turns lookups off). Its usage policy allows about one request a
// second, which listing edits stay well under.

export type ListingArea = {
  city: string | null
  province: string | null
  postal_code: string | null
}

export type Coordinates = { latitude: number; longitude: number }

const DEFAULT_GEOCODER = "https://nominatim.openstreetmap.org/search"
const USER_AGENT = "bookiland-backend/1.0"

// Up to ~1 km, the same for a listing every time
const JITTER_DEGREES = 0.009

const hash = (text: string) => {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  }
  return h >>> 0
}

export const offsetFor = (
  listingId: string,
  { latitude, longitude }: Coordinates
): Coordinates => {
  const h = hash(listingId)
  const dx = ((h & 0xffff) / 0xffff - 0.5) * 2 * JITTER_DEGREES
  const dy = ((h >>> 16) / 0xffff - 0.5) * 2 * JITTER_DEGREES
  return {
    latitude: Number((latitude + dy).toFixed(6)),
    longitude: Number((longitude + dx).toFixed(6)),
  }
}

const lookup = async (
  base: string,
  fields: Record<string, string | null>,
  fetchImpl: typeof fetch
): Promise<Coordinates | null> => {
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: "1",
    countrycodes: "us",
  })
  for (const [key, value] of Object.entries(fields)) {
    if (value) params.set(key, value)
  }
  try {
    const response = await fetchImpl(`${base}?${params}`, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      return null
    }
    const [hit] = (await response.json()) as { lat: string; lon: string }[]
    const latitude = Number(hit?.lat)
    const longitude = Number(hit?.lon)
    return hit && Number.isFinite(latitude) && Number.isFinite(longitude)
      ? { latitude, longitude }
      : null
  } catch {
    return null
  }
}

// The area's coordinates, or null when it can't be found (or lookups are
// off). City, state and ZIP first; then city and state, as a ZIP that
// doesn't match the city makes the first lookup miss.
export const geocodeArea = async (
  area: ListingArea,
  { fetchImpl = fetch, url = process.env.GEOCODER_URL } = {}
): Promise<Coordinates | null> => {
  if (url === "off" || (!area.city && !area.postal_code)) {
    return null
  }
  const base = url || DEFAULT_GEOCODER
  const state = area.province

  const full = await lookup(
    base,
    { city: area.city, state, postalcode: area.postal_code },
    fetchImpl
  )
  if (full || !area.city || !area.postal_code) {
    return full
  }
  return lookup(base, { city: area.city, state }, fetchImpl)
}
