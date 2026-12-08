import { HttpTypes } from "@medusajs/types"

// What the header shows about the signed-in traveler
export type Person = {
  name: string
  shortName: string
  initials: string
  email: string
}

export const toPerson = (customer: HttpTypes.StoreCustomer): Person => {
  const first = customer.first_name?.trim() ?? ""
  const last = customer.last_name?.trim() ?? ""
  const name = [first, last].filter(Boolean).join(" ") || customer.email
  const shortName = first ? (last ? `${first} ${last[0]}.` : first) : name
  const initials =
    (first[0] ?? "") + (last[0] ?? "") || customer.email[0] || "?"

  return {
    name,
    shortName,
    initials: initials.toUpperCase(),
    email: customer.email,
  }
}
