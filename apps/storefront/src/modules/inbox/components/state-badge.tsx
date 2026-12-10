import type { TransactionState } from "@lib/data/inbox"
import { BADGE } from "@modules/layout/site-map"

import { STATE_BADGE } from "../data"

export default function StateBadge({ state }: { state: TransactionState }) {
  const badge = STATE_BADGE[state]
  return (
    <span className={`${BADGE.base} ${BADGE[badge.tone]} shrink-0`}>
      {badge.label}
    </span>
  )
}
