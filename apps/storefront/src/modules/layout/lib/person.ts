import { HttpTypes } from "@medusajs/types"

// What the header and account pages show about the signed-in user
export type Person = {
  name: string
  shortName: string
  initials: string
  email: string
  // Profile photo uploaded in account settings (customer.metadata.avatar_url)
  avatarUrl: string | null
  // Has posted a listing: gets the host's menu items (userMenu)
  isHost: boolean
}

export const toPerson = (customer: HttpTypes.StoreCustomer): Person => {
  const first = customer.first_name?.trim() ?? ""
  const last = customer.last_name?.trim() ?? ""
  const name = [first, last].filter(Boolean).join(" ") || customer.email
  const shortName = first ? (last ? `${first} ${last[0]}.` : first) : name
  const initials =
    (first[0] ?? "") + (last[0] ?? "") || customer.email[0] || "?"
  const avatarUrl = customer.metadata?.avatar_url

  return {
    name,
    shortName,
    initials: initials.toUpperCase(),
    email: customer.email,
    avatarUrl: typeof avatarUrl === "string" && avatarUrl ? avatarUrl : null,
    isHost: customer.metadata?.has_listing === true,
  }
}
