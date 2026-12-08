import type { LinkDefinition } from "@medusajs/framework/types"
import { Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createProductsWorkflow,
  createRemoteLinkStep,
  updateCustomersWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"

import { LISTING_MODULE } from "../../modules/listing"
import { createListingStep } from "./steps/listing-records"
import { listingHandle, withoutUndefined } from "./utils"

export type CreateListingInput = {
  customer_id: string
  title: string
  description?: string
  property_type: string
  guests?: number
  bedrooms?: number
  beds?: number
  baths?: number
}

// Starts a draft listing from the wizard's first step: a draft product with
// one "Night" variant (priced later, no inventory: availability is separate),
// the listing record, and links to the product and the host. The host's
// metadata gets has_listing: from the first draft on, their menu shows
// "Your listings" and account settings show payouts.
export const createListingWorkflow = createWorkflow(
  "create-listing",
  (input: CreateListingInput) => {
    const { data: stores } = useQueryGraphStep({
      entity: "store",
      fields: ["default_sales_channel_id"],
    }).config({ name: "get-store" })

    const { data: profiles } = useQueryGraphStep({
      entity: "shipping_profile",
      fields: ["id", "type"],
    }).config({ name: "get-shipping-profiles" })

    const products = createProductsWorkflow.runAsStep({
      input: transform({ input, stores, profiles }, ({ input, stores, profiles }) => {
        const profile =
          profiles.find((p) => p.type === "default") ?? profiles[0]
        const salesChannelId = stores[0]?.default_sales_channel_id

        return {
          products: [
            {
              title: input.title,
              description: input.description ?? "",
              handle: listingHandle(input.title),
              status: ProductStatus.DRAFT,
              shipping_profile_id: profile?.id,
              sales_channels: salesChannelId ? [{ id: salesChannelId }] : [],
              options: [{ title: "Stay", values: ["Night"] }],
              variants: [
                {
                  title: "Night",
                  options: { Stay: "Night" },
                  manage_inventory: false,
                  prices: [],
                },
              ],
              metadata: { is_listing: true },
            },
          ],
        }
      }),
    })

    const listing = createListingStep(
      transform({ input }, ({ input }) =>
        withoutUndefined({
          property_type: input.property_type,
          guests: input.guests,
          bedrooms: input.bedrooms,
          beds: input.beds,
          baths: input.baths,
        })
      )
    )

    createRemoteLinkStep(
      transform(
        { input, listing, products },
        ({ input, listing, products }): LinkDefinition[] => [
        {
          [LISTING_MODULE]: { listing_id: listing.id },
          [Modules.PRODUCT]: { product_id: products[0].id },
        },
        {
          [Modules.CUSTOMER]: { customer_id: input.customer_id },
          [LISTING_MODULE]: { listing_id: listing.id },
        },
      ]
      )
    )

    const { data: hosts } = useQueryGraphStep({
      entity: "customer",
      fields: ["id", "metadata"],
      filters: { id: input.customer_id },
    }).config({ name: "get-host" })

    updateCustomersWorkflow.runAsStep({
      input: transform({ input, hosts }, ({ input, hosts }) => ({
        selector: { id: input.customer_id },
        update: {
          metadata: { ...(hosts[0]?.metadata ?? {}), has_listing: true },
        },
      })),
    })

    return new WorkflowResponse({ id: listing.id })
  }
)
