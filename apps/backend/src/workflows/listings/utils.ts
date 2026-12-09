import {
  LISTING_CURRENCY,
  WEEKDAYS,
  type ExceptionType,
  type ListingPhoto,
  type ListingStatus,
} from "../../modules/listing/constants"

// Query fields for a listing with its product (title, description, photos,
// nightly price) and its host
export const LISTING_FIELDS = [
  "*",
  "availability_exceptions.id",
  "availability_exceptions.start_date",
  "availability_exceptions.end_date",
  "availability_exceptions.type",
  "availability_exceptions.note",
  "product.id",
  "product.title",
  "product.description",
  "product.handle",
  "product.status",
  "product.thumbnail",
  "product.variants.id",
  "product.variants.prices.amount",
  "product.variants.prices.currency_code",
  "customer.id",
  "customer.first_name",
  "customer.last_name",
  "customer.email",
  "customer.metadata",
]

// The listing as Query returns it with LISTING_FIELDS
export type ListingRecord = {
  id: string
  photos: ListingPhoto[] | null
  amenities: string[] | null
  hosted_weekdays: number[] | null
  availability_exceptions?: ({
    id: string
    start_date: string
    end_date: string
    type: ExceptionType
    note: string | null
  } | null)[]
  product?: {
    id: string
    title: string
    description: string | null
    handle: string
    status: ListingStatus
    variants?: {
      id: string
      prices?: { amount: number; currency_code: string }[]
    }[]
  } | null
  customer?: {
    id: string
    first_name: string | null
    last_name: string | null
    email: string
    metadata: Record<string, unknown> | null
  } | null
  [key: string]: unknown
}

export const nightlyPrice = (listing: ListingRecord): number | null => {
  const price = listing.product?.variants?.[0]?.prices?.find(
    (p) => p.currency_code === LISTING_CURRENCY
  )
  return price ? Number(price.amount) : null
}

// Product images and cover for the listing's photos
export const productImages = (photos: ListingPhoto[]) => ({
  images: photos.map((photo) => ({ url: photo.url })),
  thumbnail: photos[0]?.url ?? null,
})

// The listing's status: its product's
export const listingStatus = (listing: ListingRecord): ListingStatus =>
  listing.product?.status ?? "draft"

// What the store and admin APIs return: the listing and its product fields
// flattened. `withHost` adds the host's name and email (admin only).
export const serializeListing = (
  listing: ListingRecord,
  { withHost = false }: { withHost?: boolean } = {}
) => {
  const { product, customer, availability_exceptions, ...fields } = listing

  return {
    ...fields,
    status: listingStatus(listing),
    amenities: listing.amenities ?? [],
    photos: listing.photos ?? [],
    hosted_weekdays: listing.hosted_weekdays ?? [...WEEKDAYS],
    // In date order
    availability_exceptions: (availability_exceptions ?? [])
      .filter((e): e is NonNullable<typeof e> => !!e)
      .map(({ id, start_date, end_date, type, note }) => ({
        id,
        start_date,
        end_date,
        type,
        note,
      }))
      .sort((a, b) => (a.start_date < b.start_date ? -1 : 1)),
    title: product?.title ?? "",
    description: product?.description ?? "",
    handle: product?.handle ?? null,
    product_id: product?.id ?? null,
    price: nightlyPrice(listing),
    currency_code: LISTING_CURRENCY,
    ...(withHost && customer
      ? {
          host: {
            id: customer.id,
            first_name: customer.first_name,
            last_name: customer.last_name,
            email: customer.email,
          },
        }
      : {}),
  }
}

export type SerializedListing = ReturnType<typeof serializeListing>

// URL-safe handle from the title with a random suffix, so two hosts can use
// the same title
export const listingHandle = (title: string) => {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
  const suffix = Math.random().toString(36).slice(2, 8)
  return slug ? `${slug}-${suffix}` : `stay-${suffix}`
}

// Drops undefined values, so they don't overwrite defaults or stored values
export const withoutUndefined = <T extends Record<string, unknown>>(data: T) =>
  Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>
