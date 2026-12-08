// Auth pages layout: centred card, ported from design/pug/components/auth/auth.pug
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { CONTAINER } from "@modules/layout/site-map"

export function AuthPage({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${CONTAINER} py-section md:py-section-lg flex flex-col items-center gap-gutter-xl`}
    >
      {children}
    </div>
  )
}

type AuthCardProps = {
  title: string
  text?: string
  children: React.ReactNode
  "data-testid"?: string
}

export function AuthCard({
  title,
  text,
  children,
  "data-testid": dataTestId,
}: AuthCardProps) {
  return (
    <div
      data-testid={dataTestId}
      className="w-full max-w-md rounded-md bg-surface-lowest border border-outline-variant p-gutter-xl sm:p-section flex flex-col gap-gutter-xl shadow-sm"
    >
      <div className="flex flex-col gap-gutter-sm text-center">
        <h1 className="text-headline-lg-mobile sm:text-headline-lg text-on-surface text-balance">
          {title}
        </h1>
        {text && (
          <p className="text-body-md text-on-surface-variant text-pretty">
            {text}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

export function AuthSwitch({
  text,
  label,
  href,
}: {
  text: string
  label: string
  href: string
}) {
  return (
    <p className="text-body-md text-on-surface-variant text-center">
      {text}{" "}
      <LocalizedClientLink
        href={href}
        className="text-label-lg text-primary underline hover:text-primary-hover"
      >
        {label}
      </LocalizedClientLink>
    </p>
  )
}
