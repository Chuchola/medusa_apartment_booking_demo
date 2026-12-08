// Content of the footer's policy and guide pages, ported from design/pug/components/policy/docs.pug.
// Facts match the rest of the design: policies from the listing wizard, 3% host fee, payouts 1 day after
// check-in, $1,000,000 host protection reported within 14 days, the 24/7 stay line.
import type { IconName } from "@modules/layout/components/icon"
import { ROUTES } from "@modules/layout/site-map"

export const STAY_LINE = "(888) 264-5263"

type BarTone = "full" | "half" | "none"

export type PolicyBlock =
  | { p: string }
  | { list: string[] }
  | { checklist: string[] }
  | { steps: [string, string][] }
  | {
      callout: {
        icon: IconName
        tone: "info" | "warning"
        title: string
        text: string
      }
    }
  | { table: { head: string[]; rows: string[][] } }
  | { cards: { icon: IconName; title: string; text: string }[] }
  | { split: { tone: "yes" | "no"; title: string; items: string[] }[] }
  | {
      timeline: {
        label: string
        text: string
        parts: [number, BarTone, string][]
        marks: [string, string, string]
      }[]
    }
  | { links: [string, string][] }

export type PolicyDoc = {
  href: string
  icon: IconName
  eyebrow: string
  audience: string
  title: string
  updated: string
  intro: string
  sections: { id: string; title: string; blocks: PolicyBlock[] }[]
}

export type PolicyKey =
  | "cancellation"
  | "trust"
  | "hostStandards"
  | "hostProtection"
  | "sustainability"
  | "privacy"
  | "terms"

export const POLICY_DOCS: Record<PolicyKey, PolicyDoc> = {
  cancellation: {
    href: ROUTES.cancellation,
    icon: "calendar",
    eyebrow: "Policies",
    audience: "For travelers and hosts",
    title: "Cancellation policy",
    updated: "September 1, 2026",
    intro:
      "Every listing uses one of three policies, chosen by the host. You see it on the stay page and again at checkout, before you pay.",
    sections: [
      {
        id: "policies",
        title: "The three policies",
        blocks: [
          {
            timeline: [
              {
                label: "Flexible",
                text: "Full refund up to 24 hours before check-in.",
                parts: [
                  [80, "full", "Full refund"],
                  [20, "none", "No refund"],
                ],
                marks: ["Booking", "24 h before", "Check-in"],
              },
              {
                label: "Moderate",
                text: "Full refund up to 5 days before check-in.",
                parts: [
                  [65, "full", "Full refund"],
                  [35, "none", "No refund"],
                ],
                marks: ["Booking", "5 days before", "Check-in"],
              },
              {
                label: "Strict",
                text: "50% refund up to 14 days before check-in.",
                parts: [
                  [50, "half", "50% refund"],
                  [50, "none", "No refund"],
                ],
                marks: ["Booking", "14 days before", "Check-in"],
              },
            ],
          },
          {
            p: "Times count from the listing's check-in time in the cabin's local time zone. For example, with Moderate and check-in on Saturday at 3:00 PM, you can cancel for a full refund until 3:00 PM on Monday.",
          },
        ],
      },
      {
        id: "fees",
        title: "What's refunded",
        blocks: [
          {
            table: {
              head: ["Part of the price", "Inside the refund window", "After it"],
              rows: [
                ["Nightly price", "Refunded as the policy says", "Not refunded"],
                ["Cleaning fee", "Refunded", "Refunded if you cancel before check-in"],
                ["bookiland service fee", "Refunded", "Not refunded"],
                ["Taxes", "Refunded", "Refunded with the part of the price they were charged on"],
              ],
            },
          },
          {
            p: "Refunds go back to the card you paid with on the day you cancel. Banks usually show them in 5–10 business days.",
          },
        ],
      },
      {
        id: "how",
        title: "How to cancel",
        blocks: [
          {
            steps: [
              ["Open Your bookings", "Choose the stay and select Cancel booking."],
              [
                "Check the refund",
                "We show the exact amount before you confirm, broken down by nightly price and fees.",
              ],
              [
                "Confirm",
                "The host is told at once and the nights open up for other travelers.",
              ],
            ],
          },
          {
            p: "Booking requests the host hasn't answered yet can be withdrawn from the Inbox at any time. You were never charged for them.",
          },
        ],
      },
      {
        id: "host-cancels",
        title: "If the host cancels",
        blocks: [
          {
            p: "You get a full refund, fees included, and our team helps you find a similar stay nearby. Hosts who cancel confirmed stays pay a fee and their listing can be hidden for the cancelled dates.",
          },
          {
            callout: {
              icon: "shield",
              tone: "info",
              title: "Something wrong when you arrive?",
              text: `If the cabin isn't as described or you can't get in, call the 24/7 stay line at ${STAY_LINE} within 24 hours of check-in. We rebook you or refund the nights you don't stay.`,
            },
          },
        ],
      },
      {
        id: "circumstances",
        title: "Extenuating circumstances",
        blocks: [
          {
            p: "Some events let travelers or hosts cancel without the usual penalty, whatever the policy says:",
          },
          {
            list: [
              "Wildfire, flood or storm evacuation orders for the area",
              "Road closures that make the cabin unreachable",
              "Serious illness or a death in the immediate family, with documents",
              "Government travel restrictions issued after the booking",
            ],
          },
          {
            p: "Contact support before you cancel so we can check the reason and refund you in full.",
          },
        ],
      },
    ],
  },
  trust: {
    href: ROUTES.trust,
    icon: "shield",
    eyebrow: "Trust & safety",
    audience: "For everyone",
    title: "Trust & safety",
    updated: "August 15, 2026",
    intro:
      "How we keep the people and the cabins on bookiland safe: who can book, how you pay, honest reviews and help at any hour.",
    sections: [
      {
        id: "verified",
        title: "Verified members",
        blocks: [
          {
            cards: [
              {
                icon: "badgeCheck",
                title: "Guests",
                text: "Confirm their email and phone, and an ID before their first booking. Hosts see a Verified badge, never the ID itself.",
              },
              {
                icon: "home",
                title: "Hosts",
                text: "Confirm their identity and payout account, and we check each listing against the host standards before its first stay.",
              },
            ],
          },
        ],
      },
      {
        id: "payments",
        title: "Secure payments",
        blocks: [
          {
            p: "Always pay through bookiland. We hold the money and send it to the host 1 day after check-in, so if the stay doesn't happen as booked, you get it back.",
          },
          {
            callout: {
              icon: "alert",
              tone: "warning",
              title: "Never pay outside bookiland",
              text: "If someone asks you to wire money, pay by gift card or move the chat to email to get a discount, it's a scam. Report the message from the Inbox.",
            },
          },
        ],
      },
      {
        id: "reviews",
        title: "Reviews you can trust",
        blocks: [
          {
            list: [
              "Only guests with a completed stay can review it, and only hosts who hosted them can review guests",
              "Both sides have 14 days after checkout and can't see each other's review until both are in",
              "Reviews can't be edited after they're published and are removed only if they break our rules",
            ],
          },
        ],
      },
      {
        id: "cabin",
        title: "Safety at the cabin",
        blocks: [
          {
            p: "Every listing needs working smoke and CO alarms, a fire extinguisher and a first aid kit. Listings show emergency information, the nearest hospital and any hazards, such as a hot tub, steep stairs or open water.",
          },
          { links: [["Read the host standards", ROUTES.hostStandards]] },
        ],
      },
      {
        id: "report",
        title: "Report a problem",
        blocks: [
          {
            steps: [
              ["In an emergency", "Call 911 first."],
              [
                "During a stay",
                `Call the 24/7 stay line at ${STAY_LINE}. We answer around the clock.`,
              ],
              [
                "Anything else",
                "Report a listing, a member or a message from its menu, or write to us from the Help Center.",
              ],
            ],
          },
        ],
      },
    ],
  },
  hostStandards: {
    href: ROUTES.hostStandards,
    icon: "badgeCheck",
    eyebrow: "Hosting",
    audience: "For hosts",
    title: "Host standards",
    updated: "July 1, 2026",
    intro:
      "What travelers can count on at every bookiland cabin. We review new listings against these standards before their first stay.",
    sections: [
      {
        id: "summary",
        title: "At a glance",
        blocks: [
          {
            table: {
              head: ["Standard", "What we expect", "How it's measured"],
              rows: [
                ["Accuracy", "Photos, amenities and rules match the cabin", "Accuracy rating of 4.5 or higher"],
                ["Cleanliness", "Fresh linen and a clean cabin for every stay", "Cleanliness rating of 4.5 or higher"],
                ["Replies", "Answer requests and messages within 24 hours", "Response rate of 90% or more"],
                ["Reliability", "Honor confirmed stays", "Fewer than 1% of stays cancelled by the host"],
              ],
            },
          },
        ],
      },
      {
        id: "accuracy",
        title: "An accurate listing",
        blocks: [
          {
            list: [
              "Recent photos of every room, taken in daylight",
              "Only the amenities guests can actually use, with seasonal ones marked",
              "Honest access notes: dirt roads, stairs, cell signal",
              "House rules and fees shown on the listing, never added later",
            ],
          },
        ],
      },
      {
        id: "safety",
        title: "Safety essentials",
        blocks: [
          {
            checklist: [
              "Smoke alarm in every bedroom and on every floor",
              "CO alarm near sleeping areas and fuel-burning appliances",
              "Fire extinguisher and first aid kit, easy to find",
              "Emergency card with the address, nearest hospital and your phone number",
              "Hot tubs with a lockable cover and posted rules",
            ],
          },
        ],
      },
      {
        id: "communication",
        title: "Communication",
        blocks: [
          {
            p: "Answer booking requests within 24 hours, or they expire. Send check-in details at least 24 hours before arrival and stay reachable during the stay.",
          },
        ],
      },
      {
        id: "fair",
        title: "Fair treatment",
        blocks: [
          {
            p: "Hosts can't decline or treat guests differently based on race, religion, national origin, disability, sex, gender identity, sexual orientation or age. Declining for reasons in your house rules, such as pets or group size, is fine.",
          },
        ],
      },
      {
        id: "review",
        title: "When a listing falls short",
        blocks: [
          {
            steps: [
              [
                "We let you know",
                "Our host team writes to you with the ratings or reports that fell below the standard.",
              ],
              [
                "You get 30 days",
                "Most issues are fixed with new photos, a clearer description or a better cleaning routine.",
              ],
              [
                "Listing paused",
                "If it still falls short, the listing is hidden from search until it's fixed. Confirmed stays go ahead.",
              ],
            ],
          },
        ],
      },
    ],
  },
  hostProtection: {
    href: ROUTES.hostProtection,
    icon: "shield",
    eyebrow: "Hosting",
    audience: "For hosts",
    title: "Host protection",
    updated: "June 1, 2026",
    intro:
      "If a guest damages your cabin or belongings during a booked stay, we cover the repair or replacement. It's included with every listing, at no cost.",
    sections: [
      {
        id: "summary",
        title: "At a glance",
        blocks: [
          {
            cards: [
              {
                icon: "shield",
                title: "Up to $1,000,000",
                text: "In damage cover for each stay booked on bookiland.",
              },
              {
                icon: "clock",
                title: "14 days to report",
                text: "After checkout, with photos and repair quotes.",
              },
              {
                icon: "cash",
                title: "$0 to you",
                text: "No fee and no deductible. It's part of the 3% host fee.",
              },
            ],
          },
        ],
      },
      {
        id: "covered",
        title: "What's covered",
        blocks: [
          {
            split: [
              {
                tone: "yes",
                title: "Covered",
                items: [
                  "Damage to the cabin, furniture and appliances",
                  "Art, valuables and outdoor equipment",
                  "Extra cleaning after a stay, such as stains or smoke",
                  "Nights you lose because repairs block the next bookings",
                ],
              },
              {
                tone: "no",
                title: "Not covered",
                items: [
                  "Normal wear and tear",
                  "Damage from weather or natural disasters",
                  "Cash and securities",
                  "Stays booked or paid outside bookiland",
                ],
              },
            ],
          },
        ],
      },
      {
        id: "claim",
        title: "How to make a claim",
        blocks: [
          {
            steps: [
              ["Document the damage", "Take photos and keep receipts or repair quotes."],
              [
                "Ask the guest first",
                "Send a request for payment from the Inbox. Many guests settle within a few days.",
              ],
              [
                "Contact host support",
                "If the guest doesn't pay within 72 hours, send the claim to us, within 14 days of checkout.",
              ],
              [
                "Get paid",
                "We usually decide within 10 days and pay to your payout account.",
              ],
            ],
          },
          {
            callout: {
              icon: "info",
              tone: "info",
              title: "Host protection isn't insurance",
              text: "It doesn't replace your homeowner's or short-term rental insurance. Guest injuries and liability claims are handled under your own policy.",
            },
          },
        ],
      },
    ],
  },
  sustainability: {
    href: ROUTES.sustainability,
    icon: "tree",
    eyebrow: "Hosting",
    audience: "For hosts",
    title: "Sustainability guide",
    updated: "October 10, 2026",
    intro:
      "Cabins and glampings sit in the places travelers come to protect. Small changes save money, and guests notice them in reviews.",
    sections: [
      {
        id: "energy",
        title: "Energy",
        blocks: [
          {
            checklist: [
              "LED bulbs everywhere, with warm white outdoors to protect night skies",
              "A smart thermostat that lowers the heat between stays",
              "An insulated, lockable cover on the hot tub",
              "A Level 2 EV charger, if you have the power: it's one of the most searched amenities",
            ],
          },
        ],
      },
      {
        id: "water",
        title: "Water",
        blocks: [
          {
            checklist: [
              "Low-flow shower heads and faucet aerators",
              "A note asking guests to reuse towels",
              "Native plants that don't need watering",
              "Rain barrels for the garden, where local rules allow",
            ],
          },
        ],
      },
      {
        id: "waste",
        title: "Waste",
        blocks: [
          {
            checklist: [
              "A labeled recycling station next to the trash",
              "Refillable soap, shampoo and dish soap instead of minis",
              "Reusable coffee filters, cloth napkins and real dishes",
              "A compost bin, if bears and raccoons can't reach it",
            ],
          },
        ],
      },
      {
        id: "guests",
        title: "Help guests tread lightly",
        blocks: [
          {
            cards: [
              {
                icon: "tree",
                title: "Leave no trace",
                text: "Share the trails nearby and the rules for campfires and pets.",
              },
              {
                icon: "coffee",
                title: "Buy local",
                text: "List farm stands, bakeries and makers within a short drive.",
              },
              {
                icon: "compass",
                title: "Arrive without a car",
                text: "Note bike routes, shuttles or the nearest train station.",
              },
            ],
          },
        ],
      },
      {
        id: "listing",
        title: "Show it on your listing",
        blocks: [
          {
            p: "Mention what you do in the description and the house rules, and add photos of the recycling station or EV charger. Be specific: “Solar panels cover most of our power” says more than “eco-friendly”.",
          },
          { links: [["Edit your listing", ROUTES.listings]] },
        ],
      },
    ],
  },
  privacy: {
    href: ROUTES.privacy,
    icon: "lock",
    eyebrow: "Legal",
    audience: "For everyone",
    title: "Privacy policy",
    updated: "September 1, 2026",
    intro:
      "What we collect when you use bookiland, why we need it, who sees it and how you stay in control.",
    sections: [
      {
        id: "collect",
        title: "What we collect",
        blocks: [
          {
            table: {
              head: ["Data", "Why we need it", "Kept for"],
              rows: [
                ["Name, email, phone", "Your account, bookings and messages", "While your account is open"],
                ["ID check result", "Verified badge for guests and hosts", "3 years"],
                ["Payment details", "Charging guests and paying hosts, through Stripe", "Stored by Stripe, not by us"],
                ["Messages and reviews", "Bookings, support and safety", "5 years after the stay"],
                ["Device and usage data", "Security and improving the site", "13 months"],
              ],
            },
          },
        ],
      },
      {
        id: "hosts",
        title: "What other members see",
        blocks: [
          {
            list: [
              "Your first name, profile photo and Verified badge, on requests and reviews",
              "Your phone number, only after a booking is confirmed",
              "Never your ID, full address, card or bank details",
            ],
          },
        ],
      },
      {
        id: "sharing",
        title: "Who we share it with",
        blocks: [
          {
            p: "Only the partners we need to run bookiland: Stripe for payments and payouts, our ID verification partner, and email and text message providers. We don't sell your personal information.",
          },
        ],
      },
      {
        id: "choices",
        title: "Your choices",
        blocks: [
          {
            list: [
              "Change your details any time in Account settings",
              "Turn off marketing emails from the link in any of them",
              "Ask for a copy of your data or for your account to be deleted",
            ],
          },
          {
            p: "California residents have extra rights under the CCPA, including the right to know and to delete. We answer requests within 30 days.",
          },
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        blocks: [
          {
            p: "We use cookies to keep you logged in and remember your searches. With your consent, we also use analytics cookies to understand which pages work. You can change this in the cookie settings at the bottom of any page.",
          },
        ],
      },
      {
        id: "contact",
        title: "Contact",
        blocks: [
          {
            p: "Write to privacy@bookiland.com or bookiland Inc., Attn: Privacy, 548 Market St, San Francisco, CA 94104.",
          },
        ],
      },
    ],
  },
  terms: {
    href: ROUTES.terms,
    icon: "info",
    eyebrow: "Legal",
    audience: "For everyone",
    title: "Terms of service",
    updated: "September 1, 2026",
    intro:
      "The agreement between you and bookiland Inc. when you browse, book or host. Please read it with the cancellation policy and the host standards.",
    sections: [
      {
        id: "about",
        title: "About bookiland",
        blocks: [
          {
            p: "bookiland is a marketplace. Hosts list their cabins and glampings, and travelers book them. A booking is an agreement between the traveler and the host; we run the site, take payments and help when something goes wrong.",
          },
        ],
      },
      {
        id: "account",
        title: "Your account",
        blocks: [
          {
            list: [
              "You must be 18 or older to create an account",
              "Keep your details accurate and your password private",
              "One account per person; hosts can manage several listings from it",
            ],
          },
        ],
      },
      {
        id: "booking",
        title: "Booking and paying",
        blocks: [
          {
            p: "The price at checkout includes the nightly price, cleaning fee, bookiland service fee and taxes. Instant book stays are charged when you book; requests are charged when the host accepts. Cancellations follow the listing's cancellation policy.",
          },
          { links: [["Read the cancellation policy", ROUTES.cancellation]] },
        ],
      },
      {
        id: "hosting",
        title: "Hosting",
        blocks: [
          {
            p: "Hosts must meet the host standards, follow local laws, permits and short-term rental rules, and handle their own taxes. bookiland keeps a 3% host service fee from each payout and pays out 1 day after check-in.",
          },
          { links: [["Read the host standards", ROUTES.hostStandards]] },
        ],
      },
      {
        id: "rules",
        title: "Things you can't do",
        blocks: [
          {
            list: [
              "Ask for or make payments outside bookiland",
              "Post false listings, reviews or messages",
              "Discriminate against other members",
              "Hold parties or events that the listing doesn't allow",
            ],
          },
          {
            p: "We can remove content, cancel bookings or close accounts that break these terms.",
          },
        ],
      },
      {
        id: "liability",
        title: "Liability and disputes",
        blocks: [
          {
            p: "We aren't responsible for the cabins themselves or for what members do, beyond what the law requires. These terms are governed by the laws of California. Most disputes are settled by individual arbitration, and you can opt out within 30 days of signing up.",
          },
        ],
      },
      {
        id: "changes",
        title: "Changes to these terms",
        blocks: [
          {
            p: "We email you 30 days before any important change. Using bookiland after that means you accept the new terms.",
          },
        ],
      },
    ],
  },
}

export const POLICY_RELATED: Record<PolicyKey, PolicyKey[]> = {
  cancellation: ["trust", "terms", "hostStandards"],
  trust: ["cancellation", "hostStandards", "privacy"],
  hostStandards: ["hostProtection", "sustainability", "terms"],
  hostProtection: ["hostStandards", "cancellation", "terms"],
  sustainability: ["hostStandards", "hostProtection", "trust"],
  privacy: ["terms", "trust", "cancellation"],
  terms: ["privacy", "cancellation", "hostStandards"],
}
