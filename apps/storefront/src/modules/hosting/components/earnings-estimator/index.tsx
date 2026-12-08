"use client"

import { useState } from "react"

import { FIELD } from "@modules/common/components/form"
import Icon from "@modules/layout/components/icon"
import { CARD, TILE } from "@modules/layout/site-map"
import { HOST_FEE, HOSTING_NIGHTS, HOSTING_REGIONS } from "@modules/hosting/data"

// "What could you earn?" card from the hosting hero (hostingHero + hostingScript in landing.pug)

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`

export default function EarningsEstimator() {
  const [region, setRegion] = useState(HOSTING_REGIONS[0].value)
  const [nights, setNights] = useState(HOSTING_NIGHTS)
  const price = HOSTING_REGIONS.find((r) => r.value === region)!.price

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className={`${CARD} p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm`}
    >
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="text-title-lg text-on-surface">What could you earn?</h2>
        <p className="text-body-sm text-on-surface-variant">
          Based on similar stays in the region, after the 3% host fee.
        </p>
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="estimate-region" className="text-label-lg text-on-surface">
          Where is your cabin?
        </label>
        <div className="relative">
          <select
            id="estimate-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className={`${FIELD} appearance-none pr-10`}
          >
            {HOSTING_REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <Icon
            name="chevronDown"
            className="w-5 h-5 text-on-surface-variant absolute right-gutter-md top-1/2 -translate-y-1/2 pointer-events-none"
          />
        </div>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-baseline justify-between gap-gutter-md">
          <label htmlFor="estimate-nights" className="text-label-lg text-on-surface">
            Nights booked a month
          </label>
          <output
            htmlFor="estimate-nights"
            className="text-title-sm text-on-surface tabular-nums"
          >
            {nights} {nights === 1 ? "night" : "nights"}
          </output>
        </div>
        <input
          id="estimate-nights"
          type="range"
          min={1}
          max={30}
          value={nights}
          onChange={(e) => setNights(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-label-sm text-on-surface-variant tabular-nums">
          <span>1</span>
          <span>30</span>
        </div>
      </div>
      <div className={`${TILE} p-gutter-lg flex flex-col gap-gutter-xs`}>
        <p className="text-label-md text-on-surface-variant">You could earn</p>
        <p className="flex items-baseline gap-gutter-xs">
          <span className="text-display-lg-mobile text-on-surface tabular-nums">
            {money(price * nights * (1 - HOST_FEE))}
          </span>
          <span className="text-body-md text-on-surface-variant">a month</span>
        </p>
        <p className="text-body-sm text-on-surface-variant tabular-nums">
          {money(price)} a night × {nights} − 3% host fee
        </p>
      </div>
      <p className="text-body-sm text-on-surface-variant">
        An estimate, not a promise: your price, season and reviews change it.
      </p>
    </form>
  )
}
