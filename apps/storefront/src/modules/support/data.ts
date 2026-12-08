// Help Center content, ported from design/pug/components/support/support.pug.
import type { IconName } from "@modules/layout/components/icon"
import { ROUTES } from "@modules/layout/site-map"
import { STAY_LINE } from "@modules/policies/docs"

export const SUPPORT_HOURS = "Every day, 7 AM – 10 PM PT"
export const SUPPORT_EMAIL = "help@bookiland.com"

export type Audience = "traveler" | "host"

export type SupportTopic = {
  id: string
  icon: IconName
  title: string
  text: string
  faq: [string, string][]
}

export const SUPPORT: Record<Audience, { label: string; topics: SupportTopic[] }> = {
  traveler: {
    label: "Travelers",
    topics: [
      {
        id: "booking",
        icon: "luggage",
        title: "Booking & payments",
        text: "Requests, Instant book, charges and receipts",
        faq: [
          [
            "When am I charged for a stay?",
            "For Instant book stays, right after you book. For requests, only when the host accepts. Until then your card is just authorized and the hold disappears if the host declines or doesn't answer within 24 hours.",
          ],
          [
            "What's the difference between Instant book and a request?",
            "Instant book confirms the dates straight away. A request goes to the host first, who accepts or declines within 24 hours. Both show the full price, including fees, before you pay.",
          ],
          [
            "Where do I find my receipt?",
            "Open Your bookings, choose the stay and select Price details. Receipts are also emailed to the address in Account settings.",
          ],
        ],
      },
      {
        id: "cancellations",
        icon: "calendar",
        title: "Cancellations & refunds",
        text: "Policies, refunds and changing dates",
        faq: [
          [
            "How do cancellation policies work?",
            "Each listing shows its policy at checkout. Flexible: full refund up to 24 hours before check-in. Moderate: full refund up to 5 days before. Strict: 50% refund up to 14 days before.",
          ],
          [
            "How long does a refund take?",
            "We send refunds the same day you cancel. Your bank usually shows them in 5–10 business days.",
          ],
          [
            "Can I change the dates of a booking?",
            "Message your host from the Inbox. If they agree, they send you a change request with the new price, which you accept in one click.",
          ],
        ],
      },
      {
        id: "stay",
        icon: "key",
        title: "Check-in & your stay",
        text: "Arrival details, codes and problems during a stay",
        faq: [
          [
            "When do I get the check-in details?",
            "The lockbox code or key instructions arrive by text and email 24 hours before check-in, and they're always on the booking in Your bookings.",
          ],
          [
            "Something is wrong at the cabin. What do I do?",
            "Message your host first. If it isn't fixed within an hour, or you can't stay, call our 24/7 stay line and we'll help find a solution or a refund.",
          ],
          [
            "Can I bring my dog?",
            "Only to listings marked Pet-friendly. Check the house rules for any pet fee and ask the host about size or number of pets.",
          ],
        ],
      },
      {
        id: "account",
        icon: "shield",
        title: "Account & security",
        text: "Logging in, verification and privacy",
        faq: [
          [
            "I forgot my password.",
            "Select Forgot password? on the log-in page and we'll email you a reset link that works for 30 minutes.",
          ],
          [
            "Why do you verify my ID?",
            "Hosts welcome verified guests into their homes. Your ID is checked by our verification partner and never shown to hosts.",
          ],
          [
            "How do I change my email or phone number?",
            "Go to Account settings. A new email address needs to be confirmed from the link we send to it.",
          ],
        ],
      },
    ],
  },
  host: {
    label: "Hosts",
    topics: [
      {
        id: "listings",
        icon: "home",
        title: "Listings & calendar",
        text: "Creating, editing and closing listings",
        faq: [
          [
            "How do I keep my calendar up to date?",
            "Set the nights you host every week, then add availability exceptions for trips or holiday weeks. Guests can only book open nights inside your booking window.",
          ],
          [
            "Can I pause a listing?",
            "Yes. In Your listings choose Close listing. It disappears from search, while confirmed stays still go ahead.",
          ],
          [
            "What makes a listing stand out?",
            "Five or more bright horizontal photos, an honest description and quick replies. Listings that answer within an hour get twice as many requests.",
          ],
        ],
      },
      {
        id: "requests",
        icon: "chat",
        title: "Requests & guests",
        text: "Accepting, declining and guest messages",
        faq: [
          [
            "How long do I have to answer a request?",
            "24 hours. After that the request expires and the dates open up again. Expired requests lower your response rate.",
          ],
          [
            "Can I decline a request?",
            "Yes, but tell the guest why in a message. Declining often for no reason can lower your listing in search.",
          ],
          [
            "A guest broke the house rules. What now?",
            "Write down what happened, add photos and contact host support within 14 days of checkout. We'll review it with you.",
          ],
        ],
      },
      {
        id: "payouts",
        icon: "cash",
        title: "Payouts & taxes",
        text: "When you're paid, fees and tax forms",
        faq: [
          [
            "When do I get paid?",
            "We send each payout 1 day after the guest checks in. Banks usually show it within 2–3 business days.",
          ],
          [
            "What does bookiland charge hosts?",
            "A 3% host service fee, taken from each payout. There's no fee to list a cabin.",
          ],
          [
            "Do you send tax forms?",
            "Yes. With a W-9 on file, your 1099-K is available in Account settings by January 31.",
          ],
        ],
      },
      {
        id: "protection",
        icon: "shield",
        title: "Host protection & safety",
        text: "Damage cover, standards and safety",
        faq: [
          [
            "What does host protection cover?",
            "Damage by guests to your cabin and belongings up to $1,000,000 when you report it within 14 days of checkout.",
          ],
          [
            "What are the host standards?",
            "Accurate listings, clean cabins, working smoke and CO alarms, and replies within 24 hours. We check them before your first stay.",
          ],
          [
            "How do I report a safety issue?",
            "Call the 24/7 stay line for anything urgent. For everything else, use the form below and choose Safety.",
          ],
        ],
      },
    ],
  },
}

export const CONTACT_WAYS: {
  icon: IconName
  title: string
  text: string
  meta: string
  action: string
  href: string
  external?: boolean
}[] = [
  {
    icon: "chat",
    title: "Chat with us",
    text: "Replies in about 2 minutes",
    meta: SUPPORT_HOURS,
    action: "Start a chat",
    href: ROUTES.supportChat,
  },
  {
    icon: "mail",
    title: "Email",
    text: SUPPORT_EMAIL,
    meta: "Answers within 1 hour during support hours",
    action: "Write an email",
    href: `mailto:${SUPPORT_EMAIL}`,
    external: true,
  },
  {
    icon: "phone",
    title: "24/7 stay line",
    text: STAY_LINE,
    meta: "For urgent problems during a stay",
    action: "Call now",
    href: `tel:+1${STAY_LINE.replace(/\D/g, "")}`,
    external: true,
  },
]

export const CONTACT_TOPICS = [
  "A booking or request",
  "Payment or refund",
  "Check-in or a problem during a stay",
  "My account",
  "Hosting or payouts",
  "Safety",
  "Something else",
] as const
