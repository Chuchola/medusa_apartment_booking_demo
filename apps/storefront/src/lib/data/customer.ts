"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { HttpTypes } from "@medusajs/types"
import { FetchError } from "@medusajs/js-sdk"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheTag,
  getCartId,
  getPendingCustomer,
  removeAuthToken,
  removeCartId,
  removePendingCustomer,
  setAuthToken,
  setPendingCustomer,
} from "./cookies"

export type CustomerAuthState =
  | { state: "error"; error: string }
  | { state: "verification_required"; email: string }
  | { state: "success" }
  | null

// Requests a verification email for the given customer. The request must be
// authenticated with a token tied to the auth identity (the token returned by
// register or by a login that requires verification).
async function requestVerificationEmail(email: string, token: string) {
  await sdk.auth.verification.request(
    {
      entity_id: email,
      entity_type: "email",
    },
    {
      authorization: `Bearer ${token}`,
    }
  )
}

export const retrieveCustomer =
  async (): Promise<HttpTypes.StoreCustomer | null> => {
    const authHeaders = await getAuthHeaders()

    if (!("authorization" in authHeaders)) return null

    const headers = {
      ...authHeaders,
    }

    // Never from the data cache: the backend JWT expires (1 day by default) long before
    // the 7-day _medusa_jwt cookie, and a cached customer would outlive it. Pages would
    // then treat a signed-out visitor as signed in (log in and sign up redirect home)
    // while /api/session, which is dynamic, shows a guest.
    return await sdk.client
      .fetch<{ customer: HttpTypes.StoreCustomer }>(`/store/customers/me`, {
        method: "GET",
        query: {
          fields: "*orders",
        },
        headers,
        cache: "no-store",
      })
      .then(({ customer }) => customer)
      .catch(() => null)
  }

export const updateCustomer = async (body: HttpTypes.StoreUpdateCustomer) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const updateRes = await sdk.store.customer
    .update(body, {}, headers)
    .then(({ customer }) => customer)
    .catch(medusaError)

  const cacheTag = await getCacheTag("customers")
  revalidateTag(cacheTag, { expire: 0 })

  return updateRes
}

// Result of an account settings form (name, phone, password)
export type SettingsFormState =
  | { state: "success" }
  | { state: "error"; error: string }
  | null

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

export async function updateCustomerName(
  _currentState: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  const first_name = String(formData.get("first_name") ?? "").trim()
  const last_name = String(formData.get("last_name") ?? "").trim()

  if (!first_name || !last_name) {
    return { state: "error", error: "Enter your first and last name." }
  }

  try {
    await updateCustomer({ first_name, last_name })
    return { state: "success" }
  } catch (error) {
    return { state: "error", error: errorText(error) }
  }
}

export async function updateCustomerPhone(
  _currentState: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  const phone = String(formData.get("phone") ?? "").trim()
  const digits = phone.replace(/\D/g, "").replace(/^1(?=\d{10})/, "")

  if (digits.length !== 10) {
    return {
      state: "error",
      error: "Enter a 10-digit US phone number, e.g. (415) 890-3412.",
    }
  }

  const formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`

  try {
    await updateCustomer({ phone: formatted })
    return { state: "success" }
  } catch (error) {
    return { state: "error", error: errorText(error) }
  }
}

// Checks the current password on the backend (POST /store/customers/me/password),
// then logs in again with the new one: a password change stops older tokens from
// being renewed, so the session continues on a fresh token.
export async function updateCustomerPassword(
  _currentState: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  const current_password = String(formData.get("current_password") ?? "")
  const new_password = String(formData.get("new_password") ?? "")
  const repeat_password = String(formData.get("repeat_password") ?? "")

  if (new_password.length < 8 || !/[^A-Za-z]/.test(new_password)) {
    return {
      state: "error",
      error: "Use at least 8 characters with a number or symbol.",
    }
  }
  if (new_password !== repeat_password) {
    return { state: "error", error: "The new passwords don't match." }
  }
  if (new_password === current_password) {
    return {
      state: "error",
      error: "The new password must differ from the current one.",
    }
  }

  const customer = await retrieveCustomer()
  if (!customer) {
    return { state: "error", error: "Your session has ended. Log in again." }
  }

  try {
    await sdk.client.fetch("/store/customers/me/password", {
      method: "POST",
      body: { current_password, new_password },
      headers: await getAuthHeaders(),
    })
  } catch (error) {
    return { state: "error", error: errorText(error) }
  }

  try {
    const token = await sdk.auth.login("customer", "emailpass", {
      email: customer.email,
      password: new_password,
    })
    if (typeof token === "string") {
      await setAuthToken(token)
    }
  } catch {
    // The password is changed; at worst the customer logs in again later
  }

  return { state: "success" }
}

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"]

// Sends the profile photo (cropped and scaled in the browser) to
// POST /store/customers/me/avatar, which stores it with the File Module
export async function updateCustomerAvatar(
  formData: FormData
): Promise<SettingsFormState> {
  const photo = formData.get("photo")

  if (!(photo instanceof Blob) || !AVATAR_TYPES.includes(photo.type)) {
    return { state: "error", error: "Choose a JPEG, PNG or WebP photo." }
  }
  if (photo.size > 2 * 1024 * 1024) {
    return { state: "error", error: "The photo is larger than 2 MB." }
  }

  try {
    await sdk.client.fetch("/store/customers/me/avatar", {
      method: "POST",
      body: {
        mime_type: photo.type,
        content: Buffer.from(await photo.arrayBuffer()).toString("base64"),
      },
      headers: await getAuthHeaders(),
    })
  } catch (error) {
    return { state: "error", error: errorText(error) }
  }

  revalidateTag(await getCacheTag("customers"), { expire: 0 })
  return { state: "success" }
}

export async function removeCustomerAvatar(): Promise<SettingsFormState> {
  try {
    await sdk.client.fetch("/store/customers/me/avatar", {
      method: "DELETE",
      headers: await getAuthHeaders(),
    })
  } catch (error) {
    return { state: "error", error: errorText(error) }
  }

  revalidateTag(await getCacheTag("customers"), { expire: 0 })
  return { state: "success" }
}

export async function signup(
  _currentState: unknown,
  formData: FormData
): Promise<CustomerAuthState> {
  const password = formData.get("password") as string
  const customerForm = {
    email: formData.get("email") as string,
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    phone: (formData.get("phone") as string) || undefined,
    // "Send me seasonal cabin drops" opt-in from the sign-up form
    metadata: { seasonal_drops: formData.get("seasonal_drops") === "on" },
  }

  try {
    await sdk.auth.register("customer", "emailpass", {
      email: customerForm.email,
      password,
    })
  } catch (error) {
    const fetchError = error as FetchError
    // An existing identity (for example, an admin user with the same email) is
    // expected and handled: the customer can still log in to link a customer
    // record. Any other error is surfaced.
    if (
      fetchError.statusText !== "Unauthorized" ||
      fetchError.message !== "Identity with email already exists"
    ) {
      return { state: "error", error: String(error) }
    }
  }

  // Persist the extra signup fields. The customer record is created during
  // login, which is deferred until after email verification when the backend
  // requires it.
  await setPendingCustomer(customerForm)

  // Continue by logging in. The login response tells us whether the backend
  // requires email verification — we don't need a storefront-side flag.
  return completeLogin(customerForm.email, password)
}

export async function login(
  _currentState: unknown,
  formData: FormData
): Promise<CustomerAuthState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  // "Keep me signed in on this device": without it the session ends with the browser
  const remember = formData.get("remember") === "on"

  return completeLogin(email, password, remember)
}

// Logs the customer in and reconciles the customer record. The behavior is
// driven entirely by the backend's login response, so it works whether or not
// email verification is enabled.
async function completeLogin(
  email: string,
  password: string,
  remember = true
): Promise<CustomerAuthState> {
  let result: Awaited<ReturnType<typeof sdk.auth.login>>

  try {
    result = await sdk.auth.login("customer", "emailpass", { email, password })
  } catch (error) {
    return { state: "error", error: String(error) }
  }

  // A `location` is returned by third-party auth providers, which this flow
  // doesn't support.
  if (typeof result === "object" && "location" in result) {
    return {
      state: "error",
      error: "This login method isn't supported by the storefront.",
    }
  }

  // The backend requires email verification and the customer hasn't verified
  // yet. Send the verification email and ask them to check their inbox.
  if (
    typeof result === "object" &&
    "verification_required" in result &&
    result.verification_required
  ) {
    try {
      await requestVerificationEmail(email, result.token)
    } catch {
      // Ignore: the customer can resend from the verification page.
    }
    return { state: "verification_required", email }
  }

  if (typeof result !== "string") {
    return {
      state: "error",
      error: "Authentication requires additional steps that aren't supported.",
    }
  }

  let token = result

  // The token may not be tied to a customer record yet — right after
  // registration, or after verifying a brand-new account. Ask the backend:
  // `/store/customers/me` rejects tokens without a registered actor, so a
  // failed retrieve means we still need to create the customer, then log in
  // again to obtain a customer-bound token.
  const customerExists = await sdk.store.customer
    .retrieve({}, { authorization: `Bearer ${token}` })
    .then(() => true)
    .catch(() => false)

  if (!customerExists) {
    const pending = await getPendingCustomer()

    try {
      await sdk.store.customer.create(
        {
          email,
          first_name: pending?.first_name,
          last_name: pending?.last_name,
          phone: pending?.phone,
          metadata: pending?.metadata,
        },
        {},
        { authorization: `Bearer ${token}` }
      )

      token = (await sdk.auth.login("customer", "emailpass", {
        email,
        password,
      })) as string
    } catch (error) {
      return { state: "error", error: String(error) }
    }

    await removePendingCustomer()
  }

  await setAuthToken(token, { persistent: remember })

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag, { expire: 0 })

  try {
    await transferCart()
  } catch (error) {
    return { state: "error", error: String(error) }
  }

  return { state: "success" }
}

// Confirms a customer's email using the token from the verification link.
//
// The confirm route doesn't require authentication, so this works even when the
// customer opens the link on a different device than the one they signed up on.
export async function confirmEmailVerification(
  token: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await sdk.auth.verification.confirm({ code: token })
    return { success: true }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

export async function signout(countryCode: string) {
  await sdk.auth.logout()

  await removeAuthToken()

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag, { expire: 0 })

  await removeCartId()

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag, { expire: 0 })

  redirect(`/${countryCode}/account`)
}

export async function transferCart() {
  const cartId = await getCartId()

  if (!cartId) {
    return
  }

  const headers = await getAuthHeaders()

  await sdk.store.cart.transferCart(cartId, {}, headers)

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag, { expire: 0 })
}

export const addCustomerAddress = async (
  currentState: Record<string, unknown>,
  formData: FormData
): Promise<{ success: boolean; error: string | null }> => {
  const isDefaultBilling = (currentState.isDefaultBilling as boolean) || false
  const isDefaultShipping = (currentState.isDefaultShipping as boolean) || false

  const address = {
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    company: formData.get("company") as string,
    address_1: formData.get("address_1") as string,
    address_2: formData.get("address_2") as string,
    city: formData.get("city") as string,
    postal_code: formData.get("postal_code") as string,
    province: formData.get("province") as string,
    country_code: formData.get("country_code") as string,
    phone: formData.get("phone") as string,
    is_default_billing: isDefaultBilling,
    is_default_shipping: isDefaultShipping,
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.customer
    .createAddress(address, {}, headers)
    .then(async () => {
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag, { expire: 0 })
      return { success: true, error: null }
    })
    .catch((err) => {
      return { success: false, error: err.toString() }
    })
}

export const deleteCustomerAddress = async (
  addressId: string
): Promise<void> => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.customer
    .deleteAddress(addressId, headers)
    .then(async () => {
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag, { expire: 0 })
      return { success: true, error: null }
    })
    .catch((err) => {
      return { success: false, error: err.toString() }
    })
}

export const updateCustomerAddress = async (
  currentState: Record<string, unknown>,
  formData: FormData
): Promise<{ success: boolean; error: string | null }> => {
  const addressId =
    (currentState.addressId as string) || (formData.get("addressId") as string)

  if (!addressId) {
    return { success: false, error: "Address ID is required" }
  }

  const address = {
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    company: formData.get("company") as string,
    address_1: formData.get("address_1") as string,
    address_2: formData.get("address_2") as string,
    city: formData.get("city") as string,
    postal_code: formData.get("postal_code") as string,
    province: formData.get("province") as string,
    country_code: formData.get("country_code") as string,
  } as HttpTypes.StoreUpdateCustomerAddress

  const phone = formData.get("phone") as string

  if (phone) {
    address.phone = phone
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.customer
    .updateAddress(addressId, address, {}, headers)
    .then(async () => {
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag, { expire: 0 })
      return { success: true, error: null }
    })
    .catch((err) => {
      return { success: false, error: err.toString() }
    })
}
