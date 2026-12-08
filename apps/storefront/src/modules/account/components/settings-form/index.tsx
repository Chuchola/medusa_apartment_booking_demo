"use client"

import { startTransition, useActionState, useEffect, useRef, useState } from "react"

import type { SettingsFormState } from "@lib/data/customer"
import { FormAlert } from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { BTN } from "@modules/layout/site-map"

type SettingsFormProps = {
  action: (
    state: SettingsFormState,
    formData: FormData
  ) => Promise<SettingsFormState>
  saveLabel: string
  // Clear the fields after saving (passwords) instead of keeping what was typed
  clearOnSuccess?: boolean
  "data-testid"?: string
  children: React.ReactNode
}

const fieldValues = (form: HTMLFormElement) =>
  Array.from(form.elements)
    .filter(
      (el): el is HTMLInputElement =>
        el instanceof HTMLInputElement || el instanceof HTMLSelectElement
    )
    .map((el) => (el.type === "checkbox" ? String(el.checked) : el.value))

// One settings card form (+saveRow and dirtyFormScript in design/pug): Save and Cancel stay
// disabled until a field changes, Cancel restores the saved values, and a saved form shows
// "Changes saved" until the next edit.
export default function SettingsForm({
  action,
  saveLabel,
  clearOnSuccess,
  "data-testid": dataTestId,
  children,
}: SettingsFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const snapshot = useRef<string[]>([])
  const [dirty, setDirty] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [state, formAction, pending] = useActionState(action, null)

  const check = () => {
    const form = formRef.current
    if (!form) return
    const now = fieldValues(form)
    setDirty(now.some((v, i) => v !== snapshot.current[i]))
  }

  useEffect(() => {
    if (formRef.current) snapshot.current = fieldValues(formRef.current)
  }, [])

  useEffect(() => {
    const form = formRef.current
    if (!form || state?.state !== "success") return
    if (clearOnSuccess) form.reset()
    snapshot.current = fieldValues(form)
    setDirty(false)
  }, [state, clearOnSuccess])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // Submit by hand so React does not reset the fields after the action
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setShowResult(true)
    startTransition(() => formAction(formData))
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onInput={() => {
        setShowResult(false)
        check()
      }}
      onReset={() => {
        setShowResult(false)
        // Values are restored after the reset event
        setTimeout(check, 0)
      }}
      className="flex flex-col gap-gutter-lg"
      data-testid={dataTestId}
    >
      {children}
      {showResult && state?.state === "error" && (
        <FormAlert tone="error" title="Not saved">
          {state.error}
        </FormAlert>
      )}
      <div className="flex flex-wrap items-center justify-end gap-gutter-md">
        {showResult && state?.state === "success" && !pending && (
          <p
            role="status"
            className="mr-auto inline-flex items-center gap-gutter-xs text-label-lg text-success"
          >
            <Icon name="checkCircle" className="w-5 h-5" />
            <span>Changes saved</span>
          </p>
        )}
        <button
          type="reset"
          disabled={!dirty || pending}
          className={BTN.secondary}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!dirty || pending}
          aria-busy={pending}
          className={BTN.primary}
        >
          {saveLabel}
        </button>
      </div>
    </form>
  )
}
