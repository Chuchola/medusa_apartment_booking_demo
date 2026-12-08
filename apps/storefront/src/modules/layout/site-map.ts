// Site navigation data for the header and footer, ported from design/pug/components
// (routes.pug, header/menus.pug, footer.pug). Paths are relative to /[countryCode].
// Pages that are designed but not built yet point at their planned path and fall through to not-found.
import type { IconName } from "@modules/layout/components/icon"

export const ROUTES = {
  home: "/",
  search: "/store",
  signIn: "/login",
  signUp: "/signup",
  resetPassword: "/reset-password",
  trips: "/account/orders",
  accountSettings: "/account/profile",
  saved: "/account/saved",
  inbox: "/account/inbox",
  hosting: "/list-your-cabin",
  support: "/help",
  contact: "/contact",
  cancellation: "/cancellation-policy",
  trust: "/trust-and-safety",
  hostStandards: "/host-standards",
  hostProtection: "/host-protection",
  sustainability: "/sustainability-guide",
  privacy: "/privacy",
  terms: "/terms",
} as const

export type NavKey = "search" | "destinations" | "featured" | "host"
export type UserMenuKey = "trips" | "saved" | "inbox" | "account"
export type ActiveKey = NavKey | UserMenuKey

export const NAV_ITEMS: { key: NavKey; label: string; href: string }[] = [
  { key: "search", label: "Explore stays", href: ROUTES.search },
  { key: "destinations", label: "Destinations", href: "/#destinations" },
  { key: "featured", label: "Featured cabins", href: "/#featured" },
  { key: "host", label: "Host your cabin", href: ROUTES.hosting },
]

export type UserMenuEntry =
  | { divider: true }
  | { divider?: false; key: UserMenuKey; label: string; icon: IconName; href: string }

// Avatar menu of a signed-in traveler (customer); "divider" starts a new group
export const USER_MENU: UserMenuEntry[] = [
  { key: "trips", label: "Your bookings", icon: "luggage", href: ROUTES.trips },
  { key: "saved", label: "Saved stays", icon: "heart", href: ROUTES.saved },
  { key: "inbox", label: "Inbox", icon: "chat", href: ROUTES.inbox },
  { divider: true },
  { key: "account", label: "Account settings", icon: "cog", href: ROUTES.accountSettings },
]

export const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Destinations",
    links: [
      { label: "Big Sur & Lake Tahoe", href: ROUTES.search },
      { label: "Sedona Red Rocks", href: ROUTES.search },
      { label: "Blue Ridge & Asheville", href: ROUTES.search },
      { label: "Hudson Valley", href: ROUTES.search },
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
}

export const MENU_PANEL =
  "absolute right-0 top-full mt-gutter-sm z-50 rounded-md bg-surface-lowest border border-outline-variant shadow-lg p-gutter-sm"
export const MENU_ITEM =
  "flex w-full items-center gap-gutter-md min-h-10 px-gutter-md rounded text-label-lg text-on-surface hover:bg-surface-low aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary"
export const NAV_LINK =
  "text-label-lg text-on-surface-variant hover:text-primary aria-[current=page]:text-on-surface aria-[current=page]:font-semibold transition-colors duration-state-change"
