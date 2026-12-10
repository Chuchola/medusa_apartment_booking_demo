// Site navigation data for the header and footer, ported from design/pug/components
// (routes.pug, header/menus.pug, footer.pug). Paths are relative to /[countryCode].
// Pages that are designed but not built yet point at their planned path and fall through to not-found.
import type { IconName } from "@modules/layout/components/icon"

export const ROUTES = {
  home: "/",
  search: "/search",
  // Stay page: /stays/<product handle>
  stays: "/stays",
  signIn: "/login",
  signUp: "/signup",
  resetPassword: "/reset-password",
  trips: "/account/orders",
  accountSettings: "/account/profile",
  saved: "/account/saved",
  inbox: "/account/inbox",
  hosting: "/list-your-cabin",
  support: "/help",
  contact: "/help#contact",
  supportChat: "/help/chat",
  listings: "/account/listings",
  // Outside /account: the wizard has no account sidebar (design page 16)
  newListing: "/listings/new",
  payouts: "/account/payouts",
  cancellation: "/cancellation-policy",
  trust: "/trust-and-safety",
  hostStandards: "/host-standards",
  hostProtection: "/host-protection",
  sustainability: "/sustainability-guide",
  privacy: "/privacy",
  terms: "/terms",
} as const

export type NavKey = "search" | "destinations" | "featured" | "host"
export type UserMenuKey = "trips" | "saved" | "listings" | "inbox" | "account"
export type ActiveKey = NavKey | UserMenuKey

export const NAV_ITEMS: { key: NavKey; label: string; href: string }[] = [
  { key: "search", label: "Explore stays", href: ROUTES.search },
  { key: "destinations", label: "Destinations", href: "/#destinations" },
  { key: "featured", label: "Featured cabins", href: "/#featured" },
  { key: "host", label: "Host your cabin", href: ROUTES.hosting },
]

export type UserMenuEntry =
  | { divider: true }
  | {
      divider?: false
      key: UserMenuKey
      label: string
      icon: IconName
      href: string
      // Only for users with a listing (the design's provider menu)
      hostOnly?: boolean
    }

// Avatar menu of a signed-in user; "divider" starts a new group. One account is a traveler
// and, once it posts a listing, a host too: then it also gets the hosting items.
// Read it through userMenu(), which the header and the account sidebar share.
const USER_MENU: UserMenuEntry[] = [
  { key: "trips", label: "Your bookings", icon: "luggage", href: ROUTES.trips },
  { key: "saved", label: "Saved stays", icon: "heart", href: ROUTES.saved },
  { key: "listings", label: "Your listings", icon: "home", href: ROUTES.listings, hostOnly: true },
  { key: "inbox", label: "Inbox", icon: "chat", href: ROUTES.inbox },
  { divider: true },
  { key: "account", label: "Account settings", icon: "cog", href: ROUTES.accountSettings },
]

export const userMenu = (isHost: boolean) =>
  USER_MENU.filter((item) => isHost || item.divider || !item.hostOnly)

// Role label under the logo, in the avatar menu and the account sidebar (design: Traveler / Host)
export const roleLabel = (isHost: boolean) => (isHost ? "Host" : "Traveler")

export const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Destinations",
    links: [
      { label: "Big Sur & Lake Tahoe", href: `${ROUTES.search}?q=California` },
      { label: "Sedona Red Rocks", href: `${ROUTES.search}?q=Sedona` },
      { label: "Blue Ridge & Asheville", href: `${ROUTES.search}?q=Asheville` },
      { label: "Hudson Valley", href: `${ROUTES.search}?q=Hudson+Valley` },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "List your cabin", href: ROUTES.hosting },
      { label: "Host standards", href: ROUTES.hostStandards },
      { label: "Sustainability guide", href: ROUTES.sustainability },
      { label: "Host protection", href: ROUTES.hostProtection },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: ROUTES.support },
      { label: "Cancellation policy", href: ROUTES.cancellation },
      { label: "Trust & safety", href: ROUTES.trust },
      { label: "Contact us", href: ROUTES.contact },
    ],
  },
]

export const CONTAINER = "max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8"

// Recurring shapes from design/pug/components/section.pug and header/menus.pug
export const BTN = {
  primary:
    "inline-flex items-center justify-center gap-gutter-sm min-h-11 px-gutter-xl py-gutter-sm rounded-full bg-primary hover:bg-primary-hover text-on-primary text-label-lg transition-colors duration-state-change active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
  secondary:
    "inline-flex items-center justify-center gap-gutter-sm min-h-11 px-gutter-xl py-gutter-sm rounded-full bg-surface-lowest border border-outline-variant text-on-surface hover:bg-surface-low text-label-lg transition-colors duration-state-change active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
  ghost:
    "inline-flex items-center justify-center gap-gutter-xs min-h-10 px-gutter-md rounded-full text-on-surface hover:bg-surface-low text-label-lg transition-colors duration-state-change",
  icon: "inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-lowest border border-outline-variant text-on-surface hover:bg-surface-low transition-colors duration-state-change",
  link: "inline-flex items-center gap-gutter-xs text-label-lg text-primary hover:underline",
}

// Cards are 12px hairline tiles; TILE is a flat inset panel (design/pug/components/section.pug)
export const CARD = "rounded-md bg-surface-lowest border border-outline-variant"
export const TILE = "rounded bg-surface-low"
export const EYEBROW = "text-label-md uppercase tracking-wider text-primary"
export const BADGE = {
  base: "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm text-label-sm uppercase",
  superhost: "bg-secondary-container text-secondary-on-container",
  neutral: "bg-surface-lowest text-on-surface border border-outline-variant",
  success: "bg-success-soft text-success",
  info: "bg-primary-subtle text-primary",
  muted: "bg-surface-container text-on-surface-variant",
}

export const MENU_PANEL =
  "absolute right-0 top-full mt-gutter-sm z-50 rounded-md bg-surface-lowest border border-outline-variant shadow-lg p-gutter-sm"
export const MENU_ITEM =
  "flex w-full items-center gap-gutter-md min-h-10 px-gutter-md rounded text-label-lg text-on-surface hover:bg-surface-low aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary"
export const NAV_LINK =
  "text-label-lg text-on-surface-variant hover:text-primary aria-[current=page]:text-on-surface aria-[current=page]:font-semibold transition-colors duration-state-change"

// Filter / tab chip (CHIP in design/pug/components/section.pug)
export const CHIP = {
  base: "inline-flex items-center gap-gutter-xs min-h-9 px-gutter-md rounded-full border text-label-md whitespace-nowrap transition-colors duration-state-change",
  off: "bg-surface-lowest border-outline-variant text-on-surface hover:border-primary",
  on: "bg-primary border-primary text-on-primary",
}

// Heading of the account pages built from the design (+accountPage in design/pug/components/account),
// keyed by path. Starter pages not listed here keep their own heading.
export const ACCOUNT_PAGES: Record<
  string,
  { title: string; text: string; eyebrow?: string }
> = {
  [ROUTES.accountSettings]: {
    title: "Account settings",
    text: "Your photo, name, email, phone, password and payment methods. Payouts appear once you post a listing.",
  },
  [ROUTES.inbox]: {
    title: "Inbox",
    text: "Messages with hosts about your stays and, once you host, with guests about your listings.",
  },
  [ROUTES.listings]: {
    eyebrow: "Hosting",
    title: "Your listings",
    text: "Your cabins, where each one stands and quick actions for every listing.",
  },
}
