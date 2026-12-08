import { HttpTypes } from "@medusajs/types"

import {
  updateCustomerName,
  updateCustomerPassword,
  updateCustomerPhone,
} from "@lib/data/customer"
import { FieldRow, FormField } from "@modules/common/components/form"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { toPerson } from "@modules/layout/lib/person"
import { BTN, CARD, ROUTES, TILE } from "@modules/layout/site-map"

import AccountCard from "../components/account-card"
import AvatarPicker from "../components/avatar-picker"
import SettingsForm from "../components/settings-form"
import { hasListing, memberSince } from "../lib"

// Traveler account settings, ported from design/pug/pages/14_account_settings_page.pug
// (components/account/settings.pug). Fields are half width from sm, like the design.
const HALF = "sm:max-w-[calc(50%-8px)]"

export default function AccountSettings({
  customer,
}: {
  customer: HttpTypes.StoreCustomer
}) {
  const person = toPerson(customer)

  return (
    <div className="flex flex-col gap-gutter-xl" data-testid="account-settings">
      <section
        aria-label="Profile photo"
        className={`${CARD} p-gutter-lg md:p-gutter-xl`}
      >
        <AvatarPicker
          person={person}
          meta={`Traveler · Member since ${memberSince(customer)}`}
        />
      </section>

      <AccountCard
        id="t-name"
        title="Name"
        text="Hosts see your first name after you book."
      >
        <SettingsForm
          action={updateCustomerName}
          saveLabel="Save name"
          data-testid="settings-name-form"
        >
          <FieldRow>
            <FormField
              id="t-first-name"
              name="first_name"
              label="First name"
              required
              autoComplete="given-name"
              defaultValue={customer.first_name ?? ""}
            />
            <FormField
              id="t-last-name"
              name="last_name"
              label="Last name"
              required
              autoComplete="family-name"
              defaultValue={customer.last_name ?? ""}
            />
          </FieldRow>
        </SettingsForm>
      </AccountCard>

      <AccountCard
        id="t-email"
        title="Email address"
        text="Booking confirmations, receipts and account alerts go here."
      >
        <div className={`flex flex-col gap-gutter-sm ${HALF}`}>
          <FormField
            id="t-email-field"
            name="email"
            label="Email address"
            type="email"
            icon="mail"
            readOnly
            defaultValue={customer.email}
            hint="You log in with this address. To change it, contact support."
          />
          <LocalizedClientLink href={ROUTES.contact} className={BTN.link}>
            <span>Contact support</span>
            <Icon name="arrowRight" className="w-4 h-4" />
          </LocalizedClientLink>
        </div>
      </AccountCard>

      <AccountCard
        id="t-phone"
        title="Phone number"
        text="Check-in codes and host messages arrive here by text."
      >
        <SettingsForm
          action={updateCustomerPhone}
          saveLabel="Save phone"
          data-testid="settings-phone-form"
        >
          <div className={HALF}>
            <FormField
              id="t-phone-field"
              name="phone"
              label="Phone number"
              type="tel"
              icon="phone"
              phone
              required
              autoComplete="tel-national"
              placeholder="(415) 890-3412"
              defaultValue={customer.phone ?? ""}
              hint="US number, 10 digits."
            />
          </div>
        </SettingsForm>
      </AccountCard>

      <AccountCard
        id="t-password"
        title="Password"
        text="Use at least 8 characters with a number or symbol."
      >
        <SettingsForm
          action={updateCustomerPassword}
          saveLabel="Update password"
          clearOnSuccess
          data-testid="settings-password-form"
        >
          <div className={HALF}>
            <FormField
              id="t-current-password"
              name="current_password"
              label="Current password"
              type="password"
              icon="lock"
              required
              autoComplete="current-password"
              placeholder="Enter your current password"
              link={{ label: "Forgot password?", href: ROUTES.resetPassword }}
            />
          </div>
          <FieldRow>
            <FormField
              id="t-new-password"
              name="new_password"
              label="New password"
              type="password"
              icon="lock"
              required
              minLength={8}
              pattern=".*[^A-Za-z].*"
              title="At least 8 characters with a number or symbol"
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            <FormField
              id="t-repeat-password"
              name="repeat_password"
              label="Repeat new password"
              type="password"
              icon="lock"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Type it again"
            />
          </FieldRow>
        </SettingsForm>
      </AccountCard>

      <AccountCard
        id="t-payments"
        title="Payment methods"
        text="Cards you can pay with at checkout. Card details are stored by our payment provider, Stripe."
      >
        <div className="flex items-center gap-gutter-md p-gutter-md rounded border border-dashed border-outline">
          <span className="w-12 h-12 rounded-md bg-surface-container text-on-surface-variant inline-flex items-center justify-center shrink-0">
            <Icon name="cash" className="w-6 h-6" strokeWidth={1.75} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-title-sm text-on-surface">No saved cards</p>
            <p className="text-body-sm text-on-surface-variant text-pretty">
              Cards you save when you book a stay appear here.
            </p>
          </div>
        </div>
        <p className="inline-flex items-center gap-gutter-sm text-body-sm text-on-surface-variant">
          <Icon name="shield" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          You&apos;re charged only when a host accepts your request.
        </p>
      </AccountCard>

      {hasListing(customer) && (
        <AccountCard
          id="t-payouts"
          title="Payout details"
          text="You have a listing, so add where your earnings go. bookiland pays out through Stripe in US dollars."
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md p-gutter-md rounded border border-dashed border-outline">
            <span className="w-12 h-12 rounded-md bg-surface-container text-on-surface-variant inline-flex items-center justify-center shrink-0">
              <Icon name="cash" className="w-6 h-6" strokeWidth={1.75} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-title-sm text-on-surface">
                No payout account yet
              </p>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Add a US bank account to get paid for bookings. It takes about
                5 minutes.
              </p>
            </div>
            <LocalizedClientLink
              href={ROUTES.payouts}
              className={`${BTN.primary} shrink-0`}
            >
              <Icon name="plus" className="w-4 h-4" />
              <span>Set up payouts</span>
            </LocalizedClientLink>
          </div>
          <div className={`flex items-start gap-gutter-sm p-gutter-md ${TILE} text-body-sm text-on-surface-variant`}>
            <Icon name="info" className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>
              We send each payout 1 day after the guest checks in, minus the 3%
              host fee.
            </span>
          </div>
        </AccountCard>
      )}
    </div>
  )
}
