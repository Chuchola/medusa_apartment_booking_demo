"use client"

import { useState } from "react"

import {
  FieldRow,
  FormAlert,
  FormField,
  SelectField,
  TextAreaField,
} from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { BTN, CARD } from "@modules/layout/site-map"
import { CONTACT_TOPICS, SUPPORT_EMAIL } from "@modules/support/data"

// "Send us a message" form from support.pug. There is no support inbox API yet, so the
// message opens in the visitor's email app, addressed to the support team and filled in.

export default function ContactForm() {
  const [opened, setOpened] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (key: string) => String(data.get(key) ?? "").trim()
    const booking = get("support-booking")

    const subject = `${get("support-topic")}${booking ? ` (${booking})` : ""}`
    const body = [
      get("support-message"),
      "",
      `Name: ${get("support-name")}`,
      `Email: ${get("support-email")}`,
      booking && `Booking number: ${booking}`,
    ]
      .filter((line) => line !== "")
      .join("\n")

    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`
    setOpened(true)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${CARD} p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg`}
      data-testid="support-form"
    >
      <div className="flex flex-col gap-gutter-xs">
        <h3 className="text-title-lg text-on-surface">Send us a message</h3>
        <p className="text-body-sm text-on-surface-variant">
          We reply by email, usually within an hour.
        </p>
      </div>
      <FieldRow>
        <FormField
          id="support-name"
          label="Your name"
          required
          autoComplete="name"
          placeholder="Alex Mercer"
        />
        <FormField
          id="support-email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          icon="mail"
          placeholder="you@example.com"
        />
      </FieldRow>
      <FieldRow>
        <SelectField id="support-topic" label="Topic" options={CONTACT_TOPICS} />
        <FormField
          id="support-booking"
          label="Booking number"
          optional
          mono
          placeholder="BKL-48213"
        />
      </FieldRow>
      <TextAreaField
        id="support-message"
        label="How can we help?"
        required
        rows={5}
        minLength={20}
        placeholder="Tell us what happened and what you'd like us to do."
        hint="At least 20 characters."
      />
      {opened && (
        <FormAlert tone="info" title="Message ready in your email app">
          Send it from there and we&apos;ll reply within an hour. If nothing
          opened, write to {SUPPORT_EMAIL}.
        </FormAlert>
      )}
      <div className="flex justify-end">
        <button type="submit" className={BTN.primary}>
          <Icon name="send" className="w-4 h-4 rotate-90" strokeWidth={1.75} />
          <span>Send message</span>
        </button>
      </div>
    </form>
  )
}
