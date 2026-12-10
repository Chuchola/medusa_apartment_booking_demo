import { HttpTypes } from "@medusajs/types"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Avatar from "@modules/layout/components/avatar"
import Icon from "@modules/layout/components/icon"
import DotIcon from "@modules/layout/components/unread-dot"
import NavLink from "@modules/layout/components/nav-link"
import SignOutButton from "@modules/layout/components/sign-out-button"
import { toPerson } from "@modules/layout/lib/person"
import {
  BTN,
  CARD,
  CHIP,
  ROUTES,
  roleLabel,
  userMenu,
  type UserMenuKey,
} from "@modules/layout/site-map"

import { memberSince, tripCount } from "../../lib"

// Account side column (+accountSidebar in design/pug/components/account/account.pug):
// the same items as the header avatar menu (userMenu). Below lg it becomes a strip of chips.
const ITEM =
  "flex w-full items-center gap-gutter-md min-h-11 px-gutter-md rounded text-label-lg text-on-surface hover:bg-surface-low aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary"
const COUNT =
  "min-w-6 h-6 px-1.5 rounded-full bg-surface-container text-label-md tabular-nums inline-flex items-center justify-center"

export default function AccountSidebar({
  customer,
  unreadMessages,
}: {
  customer: HttpTypes.StoreCustomer
  // Messages not read yet: a dot on the Inbox icon
  unreadMessages: number
}) {
  const person = toPerson(customer)
  const counts: Partial<Record<UserMenuKey, number>> = {
    trips: tripCount(customer),
  }
  const menu = userMenu(person.isHost)
  const items = menu.flatMap((i) => (i.divider ? [] : [i]))

  return (
    <>
      <nav
        aria-label="Account sections"
        className="lg:hidden -mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto"
      >
        <ul className="flex items-center gap-gutter-sm pb-1">
          {items.map((item) => (
            <li key={item.key}>
              <NavLink
                href={item.href}
                className={`${CHIP.base} ${CHIP.off} min-h-10 aria-[current=page]:bg-primary aria-[current=page]:border-primary aria-[current=page]:text-on-primary`}
              >
                <DotIcon
                  name={item.icon}
                  dot={item.key === "inbox" && unreadMessages > 0}
                  className="w-4 h-4"
                  strokeWidth={1.75}
                />
                <span>{item.label}</span>
                {!!counts[item.key] && (
                  <span className="tabular-nums opacity-80">
                    {counts[item.key]}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <aside
        aria-label="Account"
        className="hidden lg:flex flex-col gap-gutter-lg lg:sticky lg:top-28"
      >
        <div className={`${CARD} p-gutter-lg flex items-center gap-gutter-md`}>
          <Avatar person={person} className="w-14 h-14" textClassName="text-title-md" />
          <div className="min-w-0 flex flex-col gap-0.5">
            <p className="text-title-md text-on-surface truncate">
              {person.name}
            </p>
            <p className="text-body-sm text-on-surface-variant">
              {roleLabel(person.isHost)} · Member since {memberSince(customer)}
            </p>
          </div>
        </div>

        <nav aria-label="Account sections" className={`${CARD} p-gutter-sm`}>
          <ul className="flex flex-col gap-gutter-xs">
            {menu.map((item, i) =>
              item.divider ? (
                <li
                  key={`divider-${i}`}
                  role="presentation"
                  className="my-gutter-xs border-t border-outline-variant"
                />
              ) : (
                <li key={item.key}>
                  <NavLink href={item.href} className={ITEM}>
                    <DotIcon
                      name={item.icon}
                      dot={item.key === "inbox" && unreadMessages > 0}
                      className="w-5 h-5 shrink-0"
                      strokeWidth={1.75}
                    />
                    <span className="flex-1">{item.label}</span>
                    {!!counts[item.key] && (
                      <span className={COUNT}>{counts[item.key]}</span>
                    )}
                  </NavLink>
                </li>
              )
            )}
            <li className="mt-gutter-xs pt-gutter-xs border-t border-outline-variant">
              <SignOutButton className={`${ITEM} text-on-surface-variant`}>
                <Icon name="logout" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                <span>Log out</span>
              </SignOutButton>
            </li>
          </ul>
        </nav>

        <div className="rounded-md bg-surface-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <p className="text-title-sm text-on-surface">Need a hand?</p>
          <p className="text-body-sm text-on-surface-variant">
            Our team answers within an hour, every day from 7 AM to 10 PM PT.
          </p>
          <LocalizedClientLink href={ROUTES.contact} className={BTN.link}>
            <span>Contact support</span>
            <Icon name="arrowRight" className="w-4 h-4" />
          </LocalizedClientLink>
        </div>
      </aside>
    </>
  )
}
