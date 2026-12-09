"use client"

// Wizard building blocks from design/pug/components/listing/wizard.pug
// (wizardCounter, choiceTile, moneyField, stepHeading)
import { FIELD } from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { BTN } from "@modules/layout/site-map"

import { LISTING_STEPS, type Choice } from "../data"

export function StepHeading({ index }: { index: number }) {
  const step = LISTING_STEPS[index]
  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="text-label-md text-on-surface-variant">
        Step {index + 1} of {LISTING_STEPS.length}
      </span>
      <h2 className="text-headline-md text-on-surface">{step.title}</h2>
      <p className="text-body-md text-on-surface-variant text-pretty">
        {step.text}
      </p>
    </div>
  )
}

export function Counter({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-gutter-md py-gutter-sm">
      <label htmlFor={id} className="text-body-md text-on-surface">
        {label}
      </label>
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
          className={`${BTN.icon} disabled:opacity-40`}
        >
          <Icon name="minus" className="w-4 h-4" />
        </button>
        <input
          id={id}
          name={id.replace("listing-", "")}
          type="number"
          value={value}
          min={min}
          max={max}
          readOnly
          className="w-10 text-center bg-transparent text-label-lg text-on-surface tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
          className={`${BTN.icon} disabled:opacity-40`}
        >
          <Icon name="plus" className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export function ChoiceTile({
  name,
  choice,
  defaultChecked,
  checked,
  onChange,
  required,
  form,
}: {
  name: string
  choice: Choice
  defaultChecked?: boolean
  // Controlled use
  checked?: boolean
  onChange?: () => void
  required?: boolean
  // Another form's id: keeps the field out of the wizard's form data
  form?: string
}) {
  return (
    <label className="flex items-start gap-gutter-md p-gutter-md rounded-md border border-outline-variant bg-surface-lowest cursor-pointer hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary-subtle has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30 transition-colors duration-state-change">
      <input
        type="radio"
        name={name}
        value={choice.value}
        defaultChecked={defaultChecked}
        checked={checked}
        onChange={onChange}
        required={required}
        form={form}
        className="sr-only peer"
      />
      {choice.icon && (
        <span className="w-10 h-10 rounded-full bg-surface-low text-primary inline-flex items-center justify-center shrink-0">
          <Icon name={choice.icon} className="w-5 h-5" strokeWidth={1.75} />
        </span>
      )}
      <span className="flex-1 flex flex-col gap-0.5">
        <span className="text-title-sm text-on-surface">{choice.label}</span>
        <span className="text-body-sm text-on-surface-variant">{choice.text}</span>
      </span>
      <Icon
        name="checkCircle"
        className="w-5 h-5 text-primary shrink-0 invisible peer-checked:visible"
        strokeWidth={1.75}
      />
    </label>
  )
}

export function MoneyField({
  id,
  name,
  label,
  required,
  min = 0,
  max,
  hint,
  defaultValue,
}: {
  id: string
  name: string
  label: string
  required?: boolean
  min?: number
  max: number
  hint?: string
  defaultValue?: number | null
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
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
      <div className="relative">
        <span
          className="absolute left-gutter-lg top-1/2 -translate-y-1/2 text-body-md text-on-surface-variant pointer-events-none"
          aria-hidden="true"
        >
          $
        </span>
        <input
          id={id}
          name={name}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          required={required}
          placeholder="0"
          defaultValue={defaultValue ?? undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${FIELD} pl-9 tabular-nums`}
        />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  )
}

// Select with a placeholder option and a required mark (the State field)
export function RequiredSelect({
  id,
  name,
  label,
  options,
  defaultValue,
  autoComplete,
}: {
  id: string
  name: string
  label: string
  options: readonly string[]
  defaultValue?: string | null
  autoComplete?: string
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="text-label-md text-on-surface-variant">
        {label}
        <span className="text-error" aria-hidden="true">
          {" "}
          *
        </span>
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          required
          autoComplete={autoComplete}
          defaultValue={defaultValue ?? ""}
          className={`${FIELD} appearance-none pr-10`}
        >
          <option value="">—</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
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
