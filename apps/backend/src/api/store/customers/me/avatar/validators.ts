import { z } from "@medusajs/framework/zod"

// The storefront crops and scales the photo in the browser, so it arrives small
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024

const SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) =>
    b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) =>
    b.subarray(0, 4).toString("ascii") === "RIFF" &&
    b.subarray(8, 12).toString("ascii") === "WEBP",
}

// A base64 image whose bytes match its declared type
export const StoreUpdateCustomerAvatar = z
  .object({
    mime_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
    content: z
      .string()
      .min(1)
      .max(Math.ceil(MAX_AVATAR_BYTES / 3) * 4, "The photo is larger than 2 MB.")
      .regex(/^[A-Za-z0-9+/]+={0,2}$/, "The photo must be base64 encoded."),
  })
  .refine(
    ({ mime_type, content }) =>
      SIGNATURES[mime_type](Buffer.from(content.slice(0, 24), "base64")),
    { message: "The file is not a JPEG, PNG or WebP image.", path: ["content"] }
  )

export type StoreUpdateCustomerAvatarType = z.infer<
  typeof StoreUpdateCustomerAvatar
>
