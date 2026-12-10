import { z } from "@medusajs/framework/zod"

import { MAX_MESSAGE_LENGTH } from "../../../modules/transaction/constants"

const body = z
  .string()
  .trim()
  .min(1, "Write a message first.")
  .max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`)

// Which side of the inbox: orders (as guest) or sales (as host)
export const StoreGetTransactionsParams = z.object({
  role: z.enum(["customer", "provider"]).default("customer"),
})

export type StoreGetTransactionsParamsType = z.infer<
  typeof StoreGetTransactionsParams
>

// A guest's first message to a host about a listing
export const StoreCreateTransaction = z
  .object({
    listing_id: z.string().min(1),
    body,
  })
  .strict()

export type StoreCreateTransactionType = z.infer<typeof StoreCreateTransaction>

export const StoreCreateTransactionMessage = z.object({ body }).strict()

export type StoreCreateTransactionMessageType = z.infer<
  typeof StoreCreateTransactionMessage
>
