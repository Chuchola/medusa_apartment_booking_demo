/// <reference types="jest" />

import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  generateJwtToken,
  Modules,
} from "@medusajs/framework/utils"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

import { TRANSACTION_MODULE } from "../../src/modules/transaction"
import type TransactionModuleService from "../../src/modules/transaction/service"

jest.setTimeout(120 * 1000)

// 1x1 PNG
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

const LISTING = {
  title: "Sycamore Creek A-Frame",
  property_type: "aframe",
  description:
    "A cedar A-frame above Sycamore Creek, 10 minutes from Highway 1. Sleep in the loft under the skylight.",
  guests: 4,
}

const REST = {
  address_1: "48120 Sycamore Canyon Rd",
  city: "Big Sur",
  province: "CA",
  postal_code: "93920",
  price: 285,
  booking_mode: "request",
}

const token = (
  container: MedusaContainer,
  actorType: "customer" | "user",
  actorId: string
) => {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  return generateJwtToken(
    {
      actor_id: actorId,
      actor_type: actorType,
      auth_identity_id: `authid_${actorId}`,
      app_metadata: {},
    },
    { secret: config.projectConfig.http.jwtSecret!, expiresIn: "1h" }
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const failed = (e: { response: { status: number; data: any } }) => e.response

type Auth = { headers: Record<string, string> }

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    let store: Record<string, string>
    let host: Auth
    let guest: Auth
    let stranger: Auth
    let admin: Auth

    beforeEach(async () => {
      const container = getContainer()

      const [key] = await container
        .resolve(Modules.API_KEY)
        .createApiKeys([
          { title: "Test", type: "publishable", created_by: "test" },
        ])
      store = { "x-publishable-api-key": key.token }

      const customers = await container
        .resolve(Modules.CUSTOMER)
        .createCustomers([
          { email: "host@example.com", first_name: "Elena", last_name: "Vance" },
          { email: "guest@example.com", first_name: "Alex", last_name: "Mercer" },
          { email: "stranger@example.com", first_name: "Sam", last_name: "Rivera" },
        ])
      const user = await container
        .resolve(Modules.USER)
        .createUsers({ email: "admin@example.com" })

      const auth = (t: string) => ({
        headers: { ...store, authorization: `Bearer ${t}` },
      })
      host = auth(token(container, "customer", customers[0].id))
      guest = auth(token(container, "customer", customers[1].id))
      stranger = auth(token(container, "customer", customers[2].id))
      admin = auth(token(container, "user", user.id))
    })

    // A listing of the host's, published unless told otherwise
    const createListing = async (publish = true) => {
      const created = await api.post("/store/listings", LISTING, host)
      const id = created.data.listing.id as string
      await api.post(`/store/listings/${id}`, REST, host)
      await api.post(
        `/store/listings/${id}/photos`,
        { mime_type: "image/png", content: PNG },
        host
      )
      if (publish) {
        await api.post(`/store/listings/${id}/submit`, {}, host)
        await api.post(
          `/admin/listings/${id}/review`,
          { decision: "approve" },
          admin
        )
      }
      return id
    }

    const service = () =>
      getContainer().resolve<TransactionModuleService>(TRANSACTION_MODULE)

    describe("starting a conversation", () => {
      it("starts an inquiry with the guest's message", async () => {
        const listingId = await createListing()

        const res = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "Is the creek loud at night?" },
          guest
        )

        expect(res.status).toEqual(201)
        expect(res.data.transaction).toEqual(
          expect.objectContaining({
            id: expect.stringMatching(/^trx_/),
            state: "inquiry",
            role: "customer",
            booking: null,
            unread: 0,
            person: expect.objectContaining({ name: "Elena V." }),
            stay: expect.objectContaining({
              id: listingId,
              title: LISTING.title,
              location: "Big Sur, CA",
              thumbnail: expect.any(String),
            }),
            messages: [
              expect.objectContaining({
                type: "text",
                body: "Is the creek loud at night?",
                mine: true,
                read_at: null,
              }),
            ],
          })
        )

        // The history has the transition "inquire" from no state
        const transitions = await service().listTransitions({
          transaction_id: res.data.transaction.id,
        })
        expect(transitions).toEqual([
          expect.objectContaining({
            from: null,
            to: "inquiry",
            transition: "inquire",
            actor: "customer",
          }),
        ])
        const [transaction] = await service().listTransactions({
          id: res.data.transaction.id,
        })
        expect(transaction.version).toEqual(1)
      })

      it("adds to the guest's open inquiry instead of starting another", async () => {
        const listingId = await createListing()
        const first = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "Hello!" },
          guest
        )
        const again = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "One more question." },
          guest
        )

        expect(again.status).toEqual(200)
        expect(again.data.transaction.id).toEqual(first.data.transaction.id)
        expect(
          again.data.transaction.messages.map((m: { body: string }) => m.body)
        ).toEqual(["Hello!", "One more question."])
        expect(
          await service().listTransitions({
            transaction_id: first.data.transaction.id,
          })
        ).toHaveLength(1)
      })

      it("starts a new inquiry once the open one has moved on", async () => {
        const listingId = await createListing()
        const first = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "Hello!" },
          guest
        )
        await service().updateTransactions({
          id: first.data.transaction.id,
          state: "closed",
        })

        const next = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "Hello again!" },
          guest
        )
        expect(next.status).toEqual(201)
        expect(next.data.transaction.id).not.toEqual(first.data.transaction.id)
      })

      it("won't let a host message their own listing", async () => {
        const listingId = await createListing()
        const res = await api
          .post(
            "/store/transactions",
            { listing_id: listingId, body: "Talking to myself" },
            host
          )
          .catch(failed)
        expect(res.status).toEqual(400)
      })

      it("only takes published listings", async () => {
        const draftId = await createListing(false)
        const res = await api
          .post(
            "/store/transactions",
            { listing_id: draftId, body: "Hello?" },
            guest
          )
          .catch(failed)
        expect(res.status).toEqual(404)
        expect(await service().listTransactions({})).toEqual([])
      })

      it("needs a signed-in customer and a message", async () => {
        const listingId = await createListing()

        const anonymous = await api
          .post(
            "/store/transactions",
            { listing_id: listingId, body: "Hi" },
            { headers: store }
          )
          .catch(failed)
        expect(anonymous.status).toEqual(401)

        const empty = await api
          .post("/store/transactions", { listing_id: listingId, body: "   " }, guest)
          .catch(failed)
        expect(empty.status).toEqual(400)
      })
    })

    describe("the conversation", () => {
      const start = async () => {
        const listingId = await createListing()
        const res = await api.post(
          "/store/transactions",
          { listing_id: listingId, body: "Is the creek loud at night?" },
          guest
        )
        return res.data.transaction.id as string
      }

      it("shows up in the guest's orders and the host's sales", async () => {
        const id = await start()

        const orders = await api.get("/store/transactions", guest)
        expect(orders.data.transactions).toEqual([
          expect.objectContaining({
            id,
            role: "customer",
            unread: 0,
            last_message: expect.objectContaining({ mine: true }),
          }),
        ])
        expect(orders.data.transactions[0].messages).toBeUndefined()

        const sales = await api.get("/store/transactions?role=provider", host)
        expect(sales.data.transactions).toEqual([
          expect.objectContaining({
            id,
            role: "provider",
            unread: 1,
            person: expect.objectContaining({ name: "Alex M." }),
          }),
        ])

        expect(
          (await api.get("/store/transactions?role=provider", guest)).data
            .transactions
        ).toEqual([])
        expect(
          (await api.get("/store/transactions", host)).data.transactions
        ).toEqual([])
      })

      it("lets both sides write, and reading clears unread", async () => {
        const id = await start()

        const opened = await api.post(`/store/transactions/${id}/read`, {}, host)
        expect(opened.data.transaction.unread).toEqual(0)
        expect(opened.data.transaction.messages[0].read_at).toBeTruthy()

        const reply = await api.post(
          `/store/transactions/${id}/messages`,
          { body: "Only a gentle murmur." },
          host
        )
        expect(reply.status).toEqual(201)
        expect(reply.data.transaction.messages).toEqual([
          expect.objectContaining({ mine: false }),
          expect.objectContaining({ body: "Only a gentle murmur.", mine: true }),
        ])
        // Writing is not a transition: the state and history stay
        expect(reply.data.transaction.state).toEqual("inquiry")
        expect(await service().listTransitions({ transaction_id: id })).toHaveLength(1)

        const thread = await api.get(`/store/transactions/${id}`, guest)
        expect(thread.data.transaction.unread).toEqual(1)
        expect(thread.data.transaction.messages[1]).toEqual(
          expect.objectContaining({ body: "Only a gentle murmur.", mine: false })
        )

        // The guest's reply marks the host's message read
        const back = await api.post(
          `/store/transactions/${id}/messages`,
          { body: "Perfect, thanks!" },
          guest
        )
        expect(back.data.transaction.unread).toEqual(0)
      })

      it("counts unread messages on each side", async () => {
        const unread = async (auth: Auth) =>
          (await api.get("/store/transactions/unread", auth)).data.unread

        expect(await unread(host)).toEqual({ customer: 0, provider: 0 })

        const id = await start()
        await api.post(`/store/transactions/${id}/messages`, { body: "And a crib?" }, guest)
        expect(await unread(host)).toEqual({ customer: 0, provider: 2 })
        expect(await unread(guest)).toEqual({ customer: 0, provider: 0 })

        await api.post(`/store/transactions/${id}/messages`, { body: "Yes, both." }, host)
        expect(await unread(host)).toEqual({ customer: 0, provider: 0 })
        expect(await unread(guest)).toEqual({ customer: 1, provider: 0 })

        await api.post(`/store/transactions/${id}/read`, {}, guest)
        expect(await unread(guest)).toEqual({ customer: 0, provider: 0 })
      })

      it("takes messages in a final state too", async () => {
        const id = await start()
        await service().updateTransactions({ id, state: "closed" })

        const res = await api.post(
          `/store/transactions/${id}/messages`,
          { body: "Thanks anyway!" },
          guest
        )
        expect(res.status).toEqual(201)
        expect(res.data.transaction.state).toEqual("closed")
      })

      it("is hidden from everyone else", async () => {
        const id = await start()

        for (const call of [
          () => api.get(`/store/transactions/${id}`, stranger),
          () =>
            api.post(`/store/transactions/${id}/messages`, { body: "Hi" }, stranger),
          () => api.post(`/store/transactions/${id}/read`, {}, stranger),
        ]) {
          const res = await call().catch(failed)
          expect(res.status).toEqual(404)
        }
        expect(await service().listMessages({ transaction_id: id })).toHaveLength(1)
      })
    })
  },
})
