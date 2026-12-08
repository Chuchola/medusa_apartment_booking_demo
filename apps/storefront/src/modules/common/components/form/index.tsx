"use client"

// Form components ported from design/pug/components/form.pug. Labels sit above fields;
// hints are linked with aria-describedby="<id>-hint".
import { useState } from "react"
import { useFormStatus } from "react-dom"

import Icon, { type IconName } from "@modules/layout/components/icon"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { BTN } from "@modules/layout/site-map"

export const FIELD =
  "w-full min-h-12 rounded border border-outline-variant bg-surface-low px-gutter-lg py-gutter-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-lowest focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 invalid:[&:not(:placeholder-shown):not(:focus)]:border-error read-only:bg-surface-container read-only:text-on-surface-variant transition-colors duration-state-change"

// Formats a US number as "(415) 890-3412" and flags anything but 10 digits
function formatUsPhone(input: HTMLInputElement) {
  const d = input.value
    .replace(/\D/g, "")
    .replace(/^1(?=\d{10})/, "")
    .slice(0, 10)
  let out = d
  if (d.length > 6) out = `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  else if (d.length > 3) out = `(${d.slice(0, 3)}) ${d.slice(3)}`
  else if (d.length > 0) out = `(${d}`
  input.value = out
  const required = input.required || d.length > 0
  input.setCustomValidity(
    required && d.length !== 10
      ? "Enter a 10-digit US phone number, e.g. (415) 890-3412"
      : ""
  )
}

// React resets a form after its action runs; keep what was typed (passwords excluded)
// so a failed submit does not clear the fields. Pass `values.<name>` as defaultValue.
export function useSubmittedValues() {
  const [values, setValues] = useState<Record<string, string> | null>(null)

  const keep = (formData: FormData) => {
    const next: Record<string, string> = {}
    formData.forEach((value, key) => {
      if (key !== "password" && typeof value === "string") next[key] = value
    })
    setValues(next)
  }

  return [values, keep] as const
}

type FormFieldProps = {
  id: string
  name?: string
  label: string
  type?: "text" | "email" | "password" | "tel"
  placeholder?: string
  icon?: IconName
  hint?: string
  link?: { label: string; href: string }
  required?: boolean
  readOnly?: boolean
  optional?: boolean
  autoComplete?: string
  phone?: boolean
  minLength?: number
  pattern?: string
  title?: string
  defaultValue?: string
  mono?: boolean
  "data-testid"?: string
}

export function FormField({
  id,
  name,
  label,
  type = "text",
  placeholder,
  icon,
  hint,
  link,
  required,
  readOnly,
  optional,
  autoComplete,
  phone,
  minLength,
  pattern,
  title,
  defaultValue,
  mono,
  "data-testid": dataTestId,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const hintId = hint ? `${id}-hint` : undefined
  const isPassword = type === "password"
  const pad = `${icon ? "pl-11" : ""} ${isPassword ? "pr-12" : ""} ${
    mono ? "font-mono" : ""
  }`

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <label htmlFor={id} className="text-label-md text-on-surface-variant">
          {label}
          {required && (
            <span className="text-error" aria-hidden="true">
              {" "}
              *
            </span>
          )}
          {optional && <span className="text-outline"> (optional)</span>}
        </label>
        {link && (
          <LocalizedClientLink
            href={link.href}
            className="text-label-md text-primary hover:underline"
          >
            {link.label}
          </LocalizedClientLink>
        )}
      </div>
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            strokeWidth={1.75}
            className="w-5 h-5 text-on-surface-variant absolute left-gutter-md top-1/2 -translate-y-1/2 pointer-events-none"
          />
        )}
        <input
          id={id}
          name={name ?? id}
          type={isPassword && showPassword ? "text" : type}
          placeholder={placeholder || " "}
          required={required}
          readOnly={readOnly}
          minLength={minLength}
          pattern={pattern}
          title={title}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          inputMode={phone ? "tel" : undefined}
          onInput={phone ? (e) => formatUsPhone(e.currentTarget) : undefined}
          aria-describedby={hintId}
          data-testid={dataTestId}
          className={`${FIELD} ${pad}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-gutter-sm top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
          >
            <Icon
              name={showPassword ? "eyeOff" : "eye"}
              strokeWidth={1.75}
              className="w-5 h-5"
            />
          </button>
        )}
      </div>
      {hint && (
        <p id={hintId} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  )
}

function FieldLabel({
  id,
  label,
  required,
}: {
  id: string
  label: string
  required?: boolean
}) {
  return (
    <label htmlFor={id} className="text-label-md text-on-surface-variant">
      {label}
      {required ? (
        <span className="text-error" aria-hidden="true">
          {" "}
          *
        </span>
      ) : (
        <span className="text-outline"> (optional)</span>
      )}
    </label>
  )
}

// A select styled like the text fields (formField with options in form.pug)
export function SelectField({
  id,
  name,
  label,
  options,
  defaultValue,
}: {
  id: string
  name?: string
  label: string
  options: readonly string[]
  defaultValue?: string
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="text-label-md text-on-surface-variant">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name ?? id}
          defaultValue={defaultValue ?? options[0]}
          className={`${FIELD} appearance-none pr-10`}
        >
          {options.map((opt) => (
            <option key={opt}>{opt}</option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="w-4 h-4 text-on-surface-variant absolute right-gutter-md top-1/2 -translate-y-1/2 pointer-events-none"
        />
      </div>
    </div>
  )
}

// Multi-line field (textArea in form.pug)
export function TextAreaField({
  id,
  name,
  label,
  required,
  rows = 5,
  minLength,
  maxLength,
  placeholder,
  hint,
  defaultValue,
}: {
  id: string
  name?: string
  label: string
  required?: boolean
  rows?: number
  minLength?: number
  maxLength?: number
  placeholder?: string
  hint?: string
  defaultValue?: string
}) {
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className="flex flex-col gap-gutter-xs">
      <FieldLabel id={id} label={label} required={required} />
      <textarea
        id={id}
        name={name ?? id}
        rows={rows}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        placeholder={placeholder || " "}
        defaultValue={defaultValue}
        aria-describedby={hintId}
        className={`${FIELD} resize-y`}
      />
      {hint && (
        <p id={hintId} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  )
}

// Two fields side by side from sm
export function FieldRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
      {children}
    </div>
  )
}

type CheckboxFieldProps = {
  id: string
  name?: string
  label: string
  note?: string
  defaultChecked?: boolean
}

export function CheckboxField({
  id,
  name,
  label,
  note,
  defaultChecked,
}: CheckboxFieldProps) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-gutter-sm cursor-pointer select-none"
    >
      <input
        id={id}
        name={name ?? id}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 w-4 h-4 rounded-sm accent-primary shrink-0"
      />
      <span className="flex flex-col">
        <span className="text-body-md text-on-surface">{label}</span>
        {note && (
          <span className="text-body-sm text-on-surface-variant">{note}</span>
        )}
      </span>
    </label>
  )
}

const ALERT = {
  error: {
    box: "bg-error-container text-error-on-container border-error/30",
    icon: "alert",
    role: "alert",
  },
  success: {
    box: "bg-success-soft text-success border-success/30",
    icon: "checkCircle",
    role: "status",
  },
  info: {
    box: "bg-primary-subtle text-primary border-primary/20",
    icon: "info",
    role: "status",
  },
} as const

type FormAlertProps = {
  tone: keyof typeof ALERT
  title: string
  children?: React.ReactNode
  "data-testid"?: string
}

export function FormAlert({
  tone,
  title,
  children,
  "data-testid": dataTestId,
}: FormAlertProps) {
  const a = ALERT[tone]

  return (
    <div
      role={a.role}
      data-testid={dataTestId}
      className={`flex items-start gap-gutter-md p-gutter-md rounded border ${a.box}`}
    >
      <Icon name={a.icon} className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex flex-col gap-gutter-xs">
        <p className="text-title-sm">{title}</p>
        {children && <p className="text-body-sm">{children}</p>}
      </div>
    </div>
  )
}

// Full-width primary submit; disabled while the form action is pending
export function FormSubmitButton({
  children,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      data-testid={dataTestId}
      className={`${BTN.primary} w-full min-h-12`}
    >
      {children}
    </button>
  )
}
