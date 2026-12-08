import { z } from "@medusajs/framework/zod"

// Same rule as the settings form: at least 8 characters with a number or symbol
export const StoreUpdateCustomerPassword = z.object({
  current_password: z.string().min(1),
  new_password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[^A-Za-z]/, "Add a number or symbol."),
})

export type StoreUpdateCustomerPasswordType = z.infer<
  typeof StoreUpdateCustomerPassword
>
