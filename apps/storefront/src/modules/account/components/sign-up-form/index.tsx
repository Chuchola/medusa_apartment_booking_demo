"use client"

import { useParams, useRouter } from "next/navigation"
import { useActionState, useEffect } from "react"

import { signup } from "@lib/data/customer"
import {
  AuthCard,
  AuthSwitch,
} from "@modules/account/components/auth-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  CheckboxField,
  FieldRow,
  FormAlert,
  FormField,
  FormSubmitButton,
  useSubmittedValues,
} from "@modules/common/components/form"
import { ROUTES } from "@modules/layout/site-map"

// Sign-up with an email that already has an identity: register reports it, and the
// follow-up login fails when the password is not that account's
const EMAIL_TAKEN = /already exists|invalid email or password/i

// Sign up page (design/pug/pages/07_sign_up_page.pug)
export default function SignUpForm() {
  const [values, keep] = useSubmittedValues()
  const [state, formAction] = useActionState(
    (prev: Awaited<ReturnType<typeof signup>>, formData: FormData) => {
      keep(formData)
      return signup(prev, formData)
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
      title="Become a bookiland member"
      text="Create your bookiland profile and get access to curated stays and instant booking."
      data-testid="register-page"
    >
      {state?.state === "error" &&
        (EMAIL_TAKEN.test(state.error) ? (
          <FormAlert
            tone="error"
            title="This email is already registered"
            data-testid="register-error"
          >
            <LocalizedClientLink
              href={ROUTES.signIn}
              className="underline"
            >
              Log in instead
            </LocalizedClientLink>
            , or use another email address.
          </FormAlert>
        ) : (
          <FormAlert
            tone="error"
            title="We couldn't create your profile"
            data-testid="register-error"
          >
            {state.error.replace(/^Error:\s*/, "")}
          </FormAlert>
        ))}
      {state?.state === "verification_required" && (
        <FormAlert
          tone="info"
          title="Check your inbox"
          data-testid="register-verification-message"
        >
          We sent a verification link to {state.email}. Open it to verify your
          email, then log in.
        </FormAlert>
      )}
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <FieldRow>
          <FormField
            id="signup-first"
            name="first_name"
            defaultValue={values?.first_name}
            label="First name"
            required
            autoComplete="given-name"
            placeholder="Alex"
            data-testid="first-name-input"
          />
          <FormField
            id="signup-last"
            name="last_name"
            defaultValue={values?.last_name}
            label="Last name"
            required
            autoComplete="family-name"
            placeholder="Mercer"
            data-testid="last-name-input"
          />
        </FieldRow>
        <FormField
          id="signup-email"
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
          id="signup-phone"
          name="phone"
          defaultValue={values?.phone}
          label="Phone"
          type="tel"
          optional
          autoComplete="tel-national"
          placeholder="(415) 890-3412"
          icon="phone"
          phone
          hint="US number. We text check-in codes 24 hours before arrival."
          data-testid="phone-input"
        />
        <FormField
          id="signup-password"
          name="password"
          label="Password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Create a password"
          icon="lock"
          hint="At least 8 characters, including a number."
          minLength={8}
          pattern="(?=.*\d).{8,}"
          title="At least 8 characters, including a number"
          data-testid="password-input"
        />
        <p className="text-body-sm text-on-surface-variant text-pretty">
          By creating an account, you agree to bookiland&apos;s{" "}
          <LocalizedClientLink href={ROUTES.privacy} className="text-primary underline">
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink href={ROUTES.terms} className="text-primary underline">
            Terms of Use
          </LocalizedClientLink>
          .
        </p>
        <CheckboxField
          id="signup-news"
          name="seasonal_drops"
          defaultChecked={values?.seasonal_drops === "on"}
          label="Send me seasonal cabin drops"
          note="One curated email a month. Unsubscribe anytime."
        />
        <div className="mt-gutter-sm">
          <FormSubmitButton data-testid="register-button">Sign up</FormSubmitButton>
        </div>
        {state?.state === "success" && (
          <FormAlert tone="success" title="Welcome to bookiland">
            Your profile is ready. Taking you to curated stays…
          </FormAlert>
        )}
      </form>
      <AuthSwitch text="Already a member?" label="Log in" href={ROUTES.signIn} />
    </AuthCard>
  )
}
