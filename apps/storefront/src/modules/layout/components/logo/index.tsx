import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"

// bookiland logo (design/pug/components/logo.pug): teal mark with the A-frame glyph,
// serif wordmark with "land" in primary, optional tagline (hidden at size "sm").
const LOGO_SIZES = {
  lg: { mark: "w-11 h-11", glyph: "w-6 h-6", word: "text-headline-lg", tag: "text-label-md" },
  md: { mark: "w-9 h-9", glyph: "w-5 h-5", word: "text-headline-md", tag: "text-label-sm" },
  sm: { mark: "w-8 h-8", glyph: "w-[18px] h-[18px]", word: "text-[22px] leading-7", tag: "hidden" },
}

type LogoProps = {
  size?: keyof typeof LOGO_SIZES
  tagline?: string | null
  href?: string
  label?: string
}

export default function Logo({
  size = "md",
  tagline = null,
  href = "/",
  label = "bookiland home",
}: LogoProps) {
  const s = LOGO_SIZES[size]

  return (
    <LocalizedClientLink
      href={href}
      aria-label={label}
      className="inline-flex items-center gap-gutter-sm shrink-0 rounded-sm"
    >
      <span
        className={`${s.mark} rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0`}
      >
        <Icon name="aFrame" className={s.glyph} strokeWidth={1.75} />
      </span>
      <span className="flex flex-col">
        <span
          className={`font-logo ${s.word} font-semibold tracking-tight text-on-surface`}
        >
          booki<span className="text-primary">land</span>
        </span>
        {tagline && size !== "sm" && (
          <span
            className={`${s.tag} uppercase tracking-widest text-on-surface-variant -mt-1`}
          >
            {tagline}
          </span>
        )}
      </span>
    </LocalizedClientLink>
  )
}
