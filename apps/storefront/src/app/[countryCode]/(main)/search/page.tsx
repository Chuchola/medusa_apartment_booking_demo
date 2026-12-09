import { Metadata } from "next"

import { searchStays } from "@lib/data/stays"
import Pagination from "@modules/search/components/pagination"
import SearchView from "@modules/search/components/search-view"
import StayCard from "@modules/search/components/stay-card"
import { parseSearch, toApiParams } from "@modules/search/params"

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { q } = parseSearch(await props.searchParams)
  return {
    title: q ? `Stays for "${q}"` : "Countryside cottages & glampings",
    robots: { index: false, follow: true },
  }
}

// Search results (design/04_search_results_page) with a MapLibre map
export default async function SearchPage(props: Props) {
  const state = parseSearch(await props.searchParams)
  const { stays, count } = await searchStays(toApiParams(state))

  return (
    <div data-testid="search-container">
      <SearchView state={state} count={count} stays={stays}>
        {/* Map on: one card column at lg (map takes 440px), two from xl */}
        <ul
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 lg:group-data-[map=off]/results:grid-cols-3 gap-gutter-lg items-stretch"
          data-testid="search-results"
        >
          {stays.map((stay) => (
            <li key={stay.id}>
              <StayCard stay={stay} />
            </li>
          ))}
        </ul>
        <Pagination state={state} count={count} />
      </SearchView>
    </div>
  )
}
