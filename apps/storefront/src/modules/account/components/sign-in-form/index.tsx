"use client"

import { useParams, useRouter } from "next/navigation"
import { useActionState, useEffect } from "react"

import { login } from "@lib/data/customer"
import {
  AuthCard,
  AuthSwitch,
} from "@modules/account/components/auth-card"
import {
  CheckboxField,
  FormAlert,
  FormField,
  FormSubmitButton,
  useSubmittedValues,
} from "@modules/common/components/form"
import { ROUTES } from "@modules/layout/site-map"

// The emailpass provider answers a wrong email or password with this message
const WRONG_CREDENTIALS = /invalid email or password/i

// Log in page (design/pug/pages/06_sign_in_page.pug)
export default function SignInForm() {
  const [values, keep] = useSubmittedValues()
  const [state, formAction] = useActionState(
    (prev: Awaited<ReturnType<typeof login>>, formData: FormData) => {
      keep(formData)
      return login(prev, formData)
    },
    null
  )
  const router = useRouter()
  const { countryCode } = useParams()

  useEffect(() => {
    if (state?.state === "success") {
      router.replace(`/${countryCode}${ROUTES.home}`)
    }
  }, [state, router, countryCode])

  return (
    <AuthCard
      title="Welcome back"
      text="Log in to access your saved cabins and upcoming stays."
      data-testid="login-page"
    >
      {state?.state === "error" &&
        (WRONG_CREDENTIALS.test(state.error) ? (
          <FormAlert
            tone="error"
            title="Email or password is incorrect"
            data-testid="login-error-message"
          >
            Check your details and try again, or reset your password.
          </FormAlert>
        ) : (
          <FormAlert
            tone="error"
            title="We couldn't log you in"
            data-testid="login-error-message"
          >
            {state.error.replace(/^Error:\s*/, "")}
          </FormAlert>
        ))}
      {state?.state === "verification_required" && (
        <FormAlert
          tone="info"
          title="Verify your email"
          data-testid="login-verification-message"
        >
          We sent a verification link to {state.email}. Open it, then log in
          again.
        </FormAlert>
      )}
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <FormField
          id="signin-email"
          name="email"
          defaultValue={values?.email}
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="alex.mercer@oakmail.com"
          icon="mail"
          data-testid="email-input"
        />
        <FormField
          id="signin-password"
          name="password"
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          icon="lock"
          link={{ label: "Forgot password?", href: ROUTES.resetPassword }}
          data-testid="password-input"
        />
        <CheckboxField
          id="signin-remember"
          name="remember"
          label="Keep me signed in on this device"
          defaultChecked={values ? values.remember === "on" : true}
        />
        <div className="mt-gutter-sm">
          <FormSubmitButton data-testid="sign-in-button">Log in</FormSubmitButton>
        </div>
        {state?.state === "success" && (
          <FormAlert tone="success" title="Logged in">
            Taking you to your stays…
          </FormAlert>
        )}
      </form>
      <AuthSwitch text="Not a member?" label="Join us" href={ROUTES.signUp} />
    </AuthCard>
  )
}
