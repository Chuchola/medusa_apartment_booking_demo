import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import Logo from "@modules/layout/components/logo"
import { CONTAINER, FOOTER_COLUMNS, ROUTES } from "@modules/layout/site-map"

// Site footer ported from design/pug/components/footer.pug: one variant per breakpoint,
// columns collapse into <details> accordions on mobile.

type Size = "desktop" | "tablet" | "mobile"

const FOOTER_GRID: Record<Size, string> = {
  desktop: "grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-gutter-xl",
  tablet: "grid grid-cols-3 gap-gutter-xl",
  mobile: "grid grid-cols-1 gap-gutter-xl",
}

function FooterVariant({ size }: { size: Size }) {
  const isMobile = size === "mobile"

  return (
    <footer className="py-section">
      <div
        className={`${FOOTER_GRID[size]} pb-gutter-xl border-b border-outline-variant`}
      >
        <div
          className={`flex flex-col gap-gutter-sm max-w-xs ${
            size === "tablet" ? "col-span-3" : ""
          }`}
        >
          <Logo size="sm" />
          <p className="text-body-sm text-on-surface-variant text-pretty">
            Curated countryside cottages, A-frame cabins, and architectural
            glampings across the United States.
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) =>
          isMobile ? (
            <details
              key={col.title}
              className="border-t border-outline-variant pt-gutter-md"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between min-h-10 text-title-sm text-on-surface">
                <span>{col.title}</span>
                <Icon
                  name="chevronDown"
                  className="w-4 h-4 text-on-surface-variant"
                />
              </summary>
              <ul className="flex flex-col gap-gutter-sm pt-gutter-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <LocalizedClientLink
                      href={link.href}
                      className="text-body-md text-on-surface-variant hover:text-primary"
                    >
                      {link.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <nav
              key={col.title}
              aria-label={col.title}
              className="flex flex-col gap-gutter-sm"
            >
              <h3 className="text-title-sm text-on-surface">{col.title}</h3>
              <ul className="flex flex-col gap-gutter-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <LocalizedClientLink
                      href={link.href}
                      className="text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                    >
                      {link.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </nav>
          )
        )}
      </div>
      <div className="pt-gutter-lg flex flex-wrap items-center gap-gutter-md text-on-surface-variant">
        <span className="text-body-sm">
          © {new Date().getFullYear()} bookiland Inc.
        </span>
        <LocalizedClientLink
          href={ROUTES.privacy}
          className="text-body-sm hover:text-primary"
        >
          Privacy
        </LocalizedClientLink>
        <LocalizedClientLink
          href={ROUTES.terms}
          className="text-body-sm hover:text-primary"
        >
          Terms
        </LocalizedClientLink>
      </div>
    </footer>
  )
}

export default function Footer() {
  return (
    <div className="mt-section-lg bg-surface-lowest border-t border-outline-variant">
      <div className={CONTAINER}>
        <div className="hidden lg:block">
          <FooterVariant size="desktop" />
        </div>
        <div className="hidden md:block lg:hidden">
          <FooterVariant size="tablet" />
        </div>
        <div className="md:hidden">
          <FooterVariant size="mobile" />
        </div>
      </div>
    </div>
  )
}
