// "List your cabin" landing content, ported from design/pug/components/hosting/landing.pug.
import type { IconName } from "@modules/layout/components/icon"
import { ROUTES } from "@modules/layout/site-map"
import type { PolicyKey } from "@modules/policies/docs"

export const HOST_FEE = 0.03

// Average nightly price per region, from the stays on the site
export const HOSTING_REGIONS = [
  { value: "bigsur", label: "Big Sur & Lake Tahoe", price: 320 },
  { value: "sedona", label: "Sedona Red Rocks", price: 290 },
  { value: "blueridge", label: "Blue Ridge & Asheville", price: 245 },
  { value: "hudson", label: "Hudson Valley", price: 410 },
]
export const HOSTING_NIGHTS = 8

export const HOSTING_STEPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "camera",
    title: "Create your listing",
    text: "Add photos, amenities and your price. It takes about 15 minutes, and you can save a draft any time.",
  },
  {
    icon: "calendar",
    title: "Set your calendar and rules",
    text: "Pick the nights you host, Instant book or requests, check-in times and a cancellation policy.",
  },
  {
    icon: "cash",
    title: "Welcome guests, get paid",
    text: "Chat with guests in the Inbox. We send each payout 1 day after check-in.",
  },
]

export const HOSTING_BENEFITS: {
  icon: IconName
  title: string
  text: string
  href?: string
}[] = [
  {
    icon: "cash",
    title: "3% host fee",
    text: "No fee to list. We keep 3% of each payout, and guests see the full price before they book.",
  },
  {
    icon: "shield",
    title: "$1,000,000 protection",
    text: "Damage cover for every stay booked on bookiland, included at no cost.",
    href: ROUTES.hostProtection,
  },
  {
    icon: "badgeCheck",
    title: "Verified guests",
    text: "Every guest confirms an ID before their first stay. You choose who books with requests.",
  },
  {
    icon: "chat",
    title: "Real people, every day",
    text: "Host support from 7 AM to 10 PM PT and a 24/7 line during stays.",
  },
]

export const HOSTING_RESOURCES: PolicyKey[] = [
  "hostStandards",
  "hostProtection",
  "sustainability",
]

export const HOSTING_FAQ: [string, string][] = [
  [
    "Do I need a permit to host?",
    "Many counties ask for a short-term rental permit or a tax registration. Check your city or county website before your first stay; we show a reminder when you publish.",
  ],
  [
    "Can I host only some weekends?",
    "Yes. Choose the nights you host every week, close dates when you're away and set how far ahead guests can book.",
  ],
  [
    "What if a guest damages something?",
    "Ask the guest for payment from the Inbox first. If they don't pay within 72 hours, host protection covers up to $1,000,000.",
  ],
  [
    "Do I have to accept every request?",
    "No. You can turn off Instant book and answer each request within 24 hours. Declines must follow the host standards.",
  ],
]

// The host quoted on the page (HOST in design/pug/components/persona.pug)
export const HOST_STORY = {
  name: "Elena Vance",
  memberSince: "March 2020",
  city: "Big Sur, CA",
  rating: "4.97",
  reviews: 128,
  avatar: "/images/elena-vance.jpg",
  quote:
    "I started with one weekend a month. Two years later Cedar Ridge pays for itself, and the guests leave the cabin the way they found it.",
}
