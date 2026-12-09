import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Icon from "@modules/layout/components/icon"
import { BTN, ROUTES } from "@modules/layout/site-map"

import { PAGE_SIZE, toQueryString, type SearchState } from "../params"

const PAGE =
  "w-10 h-10 inline-flex items-center justify-center rounded-full text-label-lg tabular-nums"

// Page links keep the rest of the search (#pagination in the design)
export default function Pagination({
  state,
  count,
}: {
  state: SearchState
  count: number
}) {
  const pages = Math.ceil(count / PAGE_SIZE)
  if (pages <= 1) return null

  const href = (page: number) =>
    `${ROUTES.search}${toQueryString({ ...state, page })}`
  const current = Math.min(state.page, pages)

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-gutter-xs pt-gutter-md"
    >
      {current > 1 ? (
        <LocalizedClientLink href={href(current - 1)} aria-label="Previous page" className={BTN.icon}>
          <Icon name="chevronLeft" className="w-4 h-4" />
        </LocalizedClientLink>
      ) : (
        <span className={`${BTN.icon} opacity-40 pointer-events-none`} aria-hidden="true">
          <Icon name="chevronLeft" className="w-4 h-4" />
        </span>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((page) =>
        page === current ? (
          <span key={page} aria-current="page" className={`${PAGE} bg-primary text-on-primary`}>
            {page}
          </span>
        ) : (
          <LocalizedClientLink key={page} href={href(page)} className={`${PAGE} hover:bg-surface-low`}>
            {page}
          </LocalizedClientLink>
        )
      )}
      {current < pages ? (
        <LocalizedClientLink href={href(current + 1)} aria-label="Next page" className={BTN.icon}>
          <Icon name="chevronRight" className="w-4 h-4" />
        </LocalizedClientLink>
      ) : (
        <span className={`${BTN.icon} opacity-40 pointer-events-none`} aria-hidden="true">
          <Icon name="chevronRight" className="w-4 h-4" />
        </span>
      )}
    </nav>
  )
}
