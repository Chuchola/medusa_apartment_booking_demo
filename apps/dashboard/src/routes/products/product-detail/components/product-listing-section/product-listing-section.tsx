// @dtc: a host's listing on its product's page: what the host entered that the
// product has no field for. Moderation is the product's status on the edit
// form, which asks for a reason when rejecting.
import { HttpTypes } from "@medusajs/types"
import { Container, Heading, StatusBadge, Text } from "@medusajs/ui"
import { useTranslation } from "react-i18next"

import { SectionRow } from "../../../../../components/common/section"
import {
  useProductListing,
  type AdminListing,
} from "../../../../../hooks/api/listings"
import { useDate } from "../../../../../hooks/use-date"

type ProductListingSectionProps = {
  product: HttpTypes.AdminProduct
}

// A Sunday: Date.UTC(2023, 0, 1 + n) is weekday n
const weekdayName = (day: number, locale: string) =>
  new Date(Date.UTC(2023, 0, 1 + day)).toLocaleDateString(locale, {
    weekday: "short",
    timeZone: "UTC",
  })

// A calendar day ("2026-12-24") as a local date, so it isn't shifted a day
// by the admin's time zone
const calendarDay = (day: string) => new Date(`${day}T00:00:00`)

const nightCount = (start: string, end: string) =>
  Math.round(
    (calendarDay(end).getTime() - calendarDay(start).getTime()) / 864e5
  ) + 1

const hostName = (listing: AdminListing) => {
  if (!listing.host) {
    return null
  }
  const name = [listing.host.first_name, listing.host.last_name]
    .filter(Boolean)
    .join(" ")
  return name ? `${name} (${listing.host.email})` : listing.host.email
}

const address = (listing: AdminListing) =>
  [
    [listing.address_1, listing.address_2].filter(Boolean).join(", "),
    [
      listing.city,
      [listing.province, listing.postal_code].filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join("\n")

// The listing of the product, or null while it loads, if it failed or if the
// product is no listing. The sections share one request (same query key).
const useListing = (productId: string) => {
  const { listing } = useProductListing(productId)
  return listing ?? null
}

const SectionTitle = ({ children }: { children: string }) => (
  <div className="px-6 py-4">
    <Heading level="h2">{children}</Heading>
  </div>
)

// The host and the place; a failed load shows here
export const ProductListingSection = ({
  product,
}: ProductListingSectionProps) => {
  const { t } = useTranslation()
  const { getFullDate } = useDate()
  const { listing, isPending, isError, error } = useProductListing(product.id)

  if (isPending) {
    return null
  }

  if (isError) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-error">
          {t("products.listing.loadError", { message: error.message })}
        </Text>
      </Container>
    )
  }

  if (!listing) {
    return null
  }

  const date = (value: string | null) =>
    value ? getFullDate({ date: value, includeTime: true }) : null

  return (
    <Container className="divide-y p-0">
      {/* The status is the product's, shown at the top of the page */}
      <SectionTitle>{t("products.listing.title")}</SectionTitle>
      <SectionRow
        title={t("products.listing.host")}
        value={hostName(listing)}
      />
      <SectionRow
        title={t("products.listing.submitted")}
        value={date(listing.submitted_at)}
      />
      {listing.reviewed_at && (
        <SectionRow
          title={t("products.listing.reviewed")}
          value={date(listing.reviewed_at)}
        />
      )}
      {listing.review_note && (
        <SectionRow
          title={t("products.listing.reviewNote")}
          value={listing.review_note}
        />
      )}
      {listing.missing.length > 0 && (
        <SectionRow
          title={t("products.listing.incomplete")}
          value={listing.missing.join(", ")}
        />
      )}
      <SectionRow
        title={t("products.listing.propertyType")}
        value={listing.property_type}
      />
      <SectionRow
        title={t("products.listing.capacity")}
        value={t("products.listing.capacityValue", {
          guests: listing.guests,
          bedrooms: listing.bedrooms,
          beds: listing.beds,
          baths: listing.baths,
        })}
      />
      <SectionRow
        title={t("products.listing.address")}
        value={address(listing)}
      />
      <SectionRow
        title={t("products.listing.amenities")}
        value={listing.amenities.join(", ") || null}
      />
      <SectionRow
        title={t("products.listing.cancellation")}
        value={listing.cancellation_policy}
      />
      <SectionRow
        title={t("products.listing.houseRules")}
        value={listing.house_rules}
      />
    </Container>
  )
}

// Nightly price and cleaning fee
export const ProductListingPricingSection = ({
  product,
}: ProductListingSectionProps) => {
  const { t, i18n } = useTranslation()
  const listing = useListing(product.id)

  if (!listing) {
    return null
  }

  const money = (amount: number | null) =>
    amount
      ? new Intl.NumberFormat(i18n.language, {
          style: "currency",
          currency: listing.currency_code.toUpperCase(),
          maximumFractionDigits: 0,
        }).format(amount)
      : null

  return (
    <Container className="divide-y p-0">
      <SectionTitle>{t("products.listing.pricingTitle")}</SectionTitle>
      <SectionRow
        title={t("products.listing.price")}
        value={money(listing.price)}
      />
      <SectionRow
        title={t("products.listing.cleaningFee")}
        value={money(listing.cleaning_fee)}
      />
    </Container>
  )
}

// Booking rules, the weekly nights and the availability exceptions
export const ProductListingBookingSection = ({
  product,
}: ProductListingSectionProps) => {
  const { t, i18n } = useTranslation()
  const { getFullDate } = useDate()
  const listing = useListing(product.id)

  if (!listing) {
    return null
  }

  const exceptions = listing.availability_exceptions
  const closed = exceptions.filter((e) => e.type === "unavailable").length
  const availability = [
    listing.hosted_weekdays.length === 7
      ? t("products.listing.everyNight")
      : listing.hosted_weekdays
          .map((day) => weekdayName(day, i18n.language))
          .join(", "),
    t("products.listing.bookingWindow", {
      count: listing.booking_window_months,
    }),
    listing.advance_notice_days
      ? t("products.listing.notice", { count: listing.advance_notice_days })
      : t("products.listing.sameDay"),
    exceptions.length
      ? t("products.listing.exceptions", {
          closed,
          opened: exceptions.length - closed,
        })
      : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Container className="divide-y p-0">
      <SectionTitle>{t("products.listing.bookingTitle")}</SectionTitle>
      <SectionRow
        title={t("products.listing.booking")}
        value={t("products.listing.bookingValue", {
          mode:
            listing.booking_mode === "instant"
              ? t("products.listing.instantBook")
              : t("products.listing.requestToBook"),
          checkIn: listing.check_in_time,
          checkOut: listing.check_out_time,
          minNights: listing.min_nights,
        })}
      />
      <SectionRow
        title={t("products.listing.availability")}
        value={availability}
      />
      <div className="text-ui-fg-subtle grid grid-cols-2 items-start gap-4 px-6 py-4">
        <Text size="small" weight="plus" leading="compact">
          {t("products.listing.exceptionsTitle")}
        </Text>
        {exceptions.length ? (
          <ul className="flex flex-col gap-y-3">
            {exceptions.map((e) => {
              const start = getFullDate({ date: calendarDay(e.start_date) })
              const end = getFullDate({ date: calendarDay(e.end_date) })
              return (
                <li key={e.id} className="flex flex-col items-start gap-y-1">
                  <StatusBadge color={e.type === "available" ? "green" : "red"}>
                    {e.type === "available"
                      ? t("products.listing.exceptionOpen")
                      : t("products.listing.exceptionClosed")}
                  </StatusBadge>
                  <Text size="small" leading="compact">
                    {e.start_date === e.end_date ? start : `${start} – ${end}`}
                    {" · "}
                    {t("products.listing.nights", {
                      count: nightCount(e.start_date, e.end_date),
                    })}
                  </Text>
                  {e.note && (
                    <Text
                      size="small"
                      leading="compact"
                      className="text-ui-fg-muted break-words"
                    >
                      {e.note}
                    </Text>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <Text size="small" leading="compact">
            -
          </Text>
        )}
      </div>
    </Container>
  )
}
