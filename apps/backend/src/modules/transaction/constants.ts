// Values shared by the data models and the transition workflows. See
// docs/booking-architecture.md.

// Who does something: the actor of a transition, the sender and the
// recipient of a message. The id of a particular admin is not stored.
export const ROLES = ["customer", "provider", "operator", "system"] as const
export type Role = (typeof ROLES)[number]

// The transaction's state, the single source of truth about it
export const TRANSACTION_STATES = [
  "inquiry",
  "requested",
  "accepted",
  "closed",
  "declined",
  "expired",
  "cancelled",
  "completed",
] as const
export type TransactionState = (typeof TRANSACTION_STATES)[number]

export const FINAL_STATES: TransactionState[] = [
  "closed",
  "declined",
  "expired",
  "cancelled",
  "completed",
]

export const TRANSITIONS = [
  "inquire",
  "close",
  "request",
  "book",
  "accept",
  "decline",
  "expire",
  "cancel",
  "complete",
] as const
export type TransitionName = (typeof TRANSITIONS)[number]

// A booking never changes its dates; there is no "completed" status, the
// finished stay is the transaction's state
export const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "declined",
  "expired",
  "cancelled",
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

// These hold the listing's nights (the booking_no_overlap constraint)
export const BLOCKING_BOOKING_STATUSES: BookingStatus[] = ["pending", "accepted"]

// text: written by a person; system: an event ("Request sent")
export const MESSAGE_TYPES = ["text", "system"] as const
export type MessageType = (typeof MESSAGE_TYPES)[number]

export const SCHEDULED_TRANSITION_STATUSES = [
  "scheduled",
  "done",
  "cancelled",
  "failed",
] as const
export type ScheduledTransitionStatus =
  (typeof SCHEDULED_TRANSITION_STATUSES)[number]

// Longest message a person can send
export const MAX_MESSAGE_LENGTH = 2000

// How long the host has to answer a request; if check-in is sooner, the
// deadline is this long before check-in
export const RESPONSE_DEADLINE_HOURS = 24
export const RESPONSE_DEADLINE_BEFORE_CHECK_IN_HOURS = 1

// Postgres error code of an exclusion constraint violation: the nights are
// already booked
export const BOOKING_OVERLAP_ERROR_CODE = "23P01"
export const BOOKING_OVERLAP_CONSTRAINT = "booking_no_overlap"
