import { retrieveCustomer } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import HeaderDropdown from "@modules/layout/components/header-dropdown"
import Icon from "@modules/layout/components/icon"
import Logo from "@modules/layout/components/logo"
import NavLink from "@modules/layout/components/nav-link"
import SignOutButton from "@modules/layout/components/sign-out-button"
import {
  BTN,
  MENU_ITEM,
  MENU_PANEL,
  NAV_ITEMS,
  NAV_LINK,
  ROUTES,
  USER_MENU,
} from "@modules/layout/site-map"

// Site header ported from design/pug/components/header (states guest and traveler).
// Like the design, it renders a desktop, tablet and mobile variant and shows one per breakpoint.
// Dropdowns and the mobile menu are <details> (see HeaderDropdown).

type Size = "desktop" | "tablet" | "mobile"

type Person = {
  name: string
  shortName: string
  initials: string
  email: string
}

const toPerson = (customer: HttpTypes.StoreCustomer): Person => {
  const first = customer.first_name?.trim() ?? ""
  const last = customer.last_name?.trim() ?? ""
  const name = [first, last].filter(Boolean).join(" ") || customer.email
  const shortName = first ? (last ? `${first} ${last[0]}.` : first) : name
  const initials =
    (first[0] ?? "") + (last[0] ?? "") || customer.email[0] || "?"

  return { name, shortName, initials: initials.toUpperCase(), email: customer.email }
}

function Avatar({ person, className }: { person: Person; className: string }) {
  return (
    <span
      role="img"
      aria-label={person.name}
      className={`rounded-full bg-primary-subtle text-primary border border-outline-variant shrink-0 inline-flex items-center justify-center text-label-md ${className}`}
    >
      {person.initials}
    </span>
  )
}

function MenuIdentity({ person }: { person: Person }) {
  return (
    <div className="flex items-center gap-gutter-md px-gutter-md py-gutter-sm mb-gutter-xs border-b border-outline-variant">
      <Avatar person={person} className="w-10 h-10" />
      <div className="min-w-0">
        <p className="text-title-sm text-on-surface truncate">{person.name}</p>
        <p className="text-body-sm text-on-surface-variant truncate">
          Traveler · {person.email}
        </p>
      </div>
    </div>
  )
}

function UserMenuList() {
  return (
    <ul className="flex flex-col">
      {USER_MENU.map((item, i) =>
        item.divider ? (
          <li
            key={`divider-${i}`}
            className="my-gutter-xs border-t border-outline-variant"
            role="presentation"
          />
        ) : (
          <li key={item.key}>
            <NavLink href={item.href} className={MENU_ITEM}>
              <Icon
                name={item.icon}
                className="w-5 h-5 text-on-surface-variant shrink-0"
                strokeWidth={1.75}
              />
              <span className="flex-1">{item.label}</span>
            </NavLink>
          </li>
        )
      )}
      <li className="mt-gutter-xs pt-gutter-xs border-t border-outline-variant">
        <SignOutButton className={MENU_ITEM}>
          <Icon
            name="logout"
            className="w-5 h-5 text-on-surface-variant shrink-0"
            strokeWidth={1.75}
          />
          <span>Log out</span>
        </SignOutButton>
      </li>
    </ul>
  )
}

function NavList({ items }: { items: typeof NAV_ITEMS }) {
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.key}>
          <NavLink href={item.href} className={MENU_ITEM}>
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

// Burger: guests on tablet and mobile, signed-in travelers on mobile only
function MobileMenu({ person }: { person: Person | null }) {
  return (
    <HeaderDropdown
      summaryClassName={BTN.icon}
      summaryLabel="Open menu"
      summary={<Icon name="menu" className="w-5 h-5" />}
    >
      <nav
        aria-label="Mobile menu"
        className={`${MENU_PANEL} w-[calc(100vw-2rem)] max-w-xs`}
      >
        {person && <MenuIdentity person={person} />}
        <NavList items={NAV_ITEMS} />
        {person ? (
          <div className="mt-gutter-xs pt-gutter-xs border-t border-outline-variant">
            <UserMenuList />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-gutter-sm mt-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <LocalizedClientLink href={ROUTES.signIn} className={BTN.secondary}>
              Log in
            </LocalizedClientLink>
            <LocalizedClientLink href={ROUTES.signUp} className={BTN.primary}>
              Sign up
            </LocalizedClientLink>
          </div>
        )}
      </nav>
    </HeaderDropdown>
  )
}

function GuestActions({ size }: { size: Size }) {
  return (
    <div className="flex items-center gap-gutter-sm shrink-0">
      {size !== "mobile" && (
        <>
          <LocalizedClientLink
            href={ROUTES.signIn}
            className={BTN.ghost}
            data-testid="nav-account-link"
          >
            Log in
          </LocalizedClientLink>
          <LocalizedClientLink href={ROUTES.signUp} className={BTN.primary}>
            Sign up
          </LocalizedClientLink>
        </>
      )}
      {size !== "desktop" && <MobileMenu person={null} />}
    </div>
  )
}

function UserActions({ size, person }: { size: Size; person: Person }) {
  const isDesktop = size === "desktop"

  return (
    <div className="flex items-center gap-gutter-sm shrink-0">
      {/* Saved: not on mobile, where it lives in the burger */}
      {size !== "mobile" && (
        <NavLink
          href={ROUTES.saved}
          aria-label="Saved stays"
          className={`relative ${BTN.icon}`}
        >
          <Icon name="heart" className="w-5 h-5 text-on-surface-variant" />
        </NavLink>
      )}
      <NavLink
        href={ROUTES.inbox}
        aria-label="Inbox"
        className={`relative ${BTN.icon}`}
      >
        <Icon name="chat" className="w-5 h-5 text-on-surface-variant" />
      </NavLink>
      {size !== "mobile" ? (
        <HeaderDropdown
          summaryLabel="Account menu"
          summaryClassName="inline-flex items-center gap-gutter-sm min-h-10 pl-1 pr-gutter-md rounded-full border border-outline-variant bg-surface-lowest hover:bg-surface-low"
          summary={
            <>
              <Avatar person={person} className="w-8 h-8" />
              {isDesktop && (
                <span className="text-label-lg text-on-surface">
                  {person.shortName}
                </span>
              )}
              <Icon
                name="chevronDown"
                className="w-4 h-4 text-on-surface-variant"
              />
            </>
          }
        >
          <div className={`${MENU_PANEL} w-72`}>
            <MenuIdentity person={person} />
            {/* Tablet has no burger: the nav links not shown in the bar live here */}
            {size === "tablet" && (
              <div className="mb-gutter-xs pb-gutter-xs border-b border-outline-variant">
                <NavList items={NAV_ITEMS.filter((i) => i.key !== "search")} />
              </div>
            )}
            <UserMenuList />
          </div>
        </HeaderDropdown>
      ) : (
        <MobileMenu person={person} />
      )}
    </div>
  )
}

function Header({ size, person }: { size: Size; person: Person | null }) {
  const isDesktop = size === "desktop"
  const isMobile = size === "mobile"

  return (
    <header
      className={`flex items-center justify-between gap-gutter-lg ${
        isMobile ? "h-16" : "h-[72px]"
      }`}
    >
      <div className="flex items-center gap-gutter-xl min-w-0">
        <Logo
          size={isMobile ? "sm" : "md"}
          tagline={person ? "Traveler" : null}
        />
        {isDesktop && (
          <nav aria-label="Primary" className="flex items-center gap-gutter-xl">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.key} href={item.href} className={NAV_LINK}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
        {/* Tablet: only the search link, so the actions fit */}
        {size === "tablet" && (
          <nav aria-label="Primary">
            <NavLink href={ROUTES.search} className={NAV_LINK}>
              Explore stays
            </NavLink>
          </nav>
        )}
      </div>
      {person ? (
        <UserActions size={size} person={person} />
      ) : (
        <GuestActions size={size} />
      )}
    </header>
  )
}

export default async function Nav() {
  const customer = await retrieveCustomer().catch(() => null)
  const person = customer ? toPerson(customer) : null

  return (
    <div className="sticky top-0 z-40 bg-surface-lowest/95 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="hidden lg:block">
          <Header size="desktop" person={person} />
        </div>
        <div className="hidden md:block lg:hidden">
          <Header size="tablet" person={person} />
        </div>
        <div className="md:hidden">
          <Header size="mobile" person={person} />
        </div>
      </div>
    </div>
  )
}
