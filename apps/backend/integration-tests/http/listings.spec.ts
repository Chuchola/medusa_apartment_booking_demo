/// <reference types="jest" />

import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  generateJwtToken,
  Modules,
} from "@medusajs/framework/utils"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

jest.setTimeout(120 * 1000)

// 1x1 PNG
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

const DETAILS = {
  title: "Sycamore Creek A-Frame",
  property_type: "aframe",
  description:
    "A cedar A-frame above Sycamore Creek, 10 minutes from Highway 1. Sleep in the loft under the skylight.",
  guests: 4,
  bedrooms: 2,
  beds: 2,
  baths: 1,
}

const REST = {
  address_1: "48120 Sycamore Canyon Rd",
  city: "Big Sur",
  province: "CA",
  postal_code: "93920",
  amenities: ["Hot tub", "Wi-Fi"],
  price: 285,
  cleaning_fee: 60,
  booking_mode: "request",
  check_in_time: "3:00 PM",
  check_out_time: "11:00 AM",
  min_nights: 2,
  cancellation_policy: "moderate",
  house_rules: "Quiet hours after 10 PM.",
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
    {
      secret: config.projectConfig.http.jwtSecret!,
      expiresIn: "1h",
    }
  )
}

// The error response of a request expected to fail
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const failed = (e: { response: { status: number; data: any } }) => e.response

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    let store: Record<string, string>
    let host: { headers: Record<string, string> }
    let other: { headers: Record<string, string> }
    let admin: { headers: Record<string, string> }
    let hostId: string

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
          { email: "other@example.com", first_name: "Alex", last_name: "Mercer" },
        ])
      hostId = customers[0].id

      const user = await container
        .resolve(Modules.USER)
        .createUsers({ email: "admin@example.com" })

      const auth = (t: string) => ({
        headers: { ...store, authorization: `Bearer ${t}` },
      })
      host = auth(token(container, "customer", customers[0].id))
      other = auth(token(container, "customer", customers[1].id))
      admin = auth(token(container, "user", user.id))
    })

    const createComplete = async () => {
      const created = await api.post("/store/listings", DETAILS, host)
      const id = created.data.listing.id
      await api.post(`/store/listings/${id}`, REST, host)
      await api.post(
        `/store/listings/${id}/photos`,
        { mime_type: "image/png", content: PNG },
        host
      )
      return id as string
    }

    const productOf = async (productId: string) => {
      const { data } = await getContainer()
        .resolve(ContainerRegistrationKeys.QUERY)
        .graph({
          entity: "product",
          fields: ["status", "thumbnail", "images.url", "variants.prices.amount"],
          filters: { id: productId },
        })
      // Query's product type has no prices relation; the fields above add it
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data[0] as any
    }

    describe("host wizard", () => {
      it("requires a signed-in customer", async () => {
        const res = await api
          .post("/store/listings", DETAILS, { headers: store })
          .catch(failed)
        expect(res.status).toEqual(401)
      })

      it("creates a draft with a draft product", async () => {
        const res = await api.post("/store/listings", DETAILS, host)

        expect(res.status).toEqual(201)
        expect(res.data.listing).toEqual(
          expect.objectContaining({
            id: expect.stringMatching(/^lst_/),
            status: "draft",
            title: DETAILS.title,
            property_type: "aframe",
            guests: 4,
            price: null,
            missing: ["location", "pricing", "photos"],
          })
        )
        const product = await productOf(res.data.listing.product_id)
        expect(product.status).toEqual("draft")

        // The first draft makes the customer a host: "Your listings" shows in their menu
        const customer = await getContainer()
          .resolve(Modules.CUSTOMER)
          .retrieveCustomer(hostId)
        expect(customer.metadata?.has_listing).toEqual(true)
      })

      it("saves every step, adds photos and submits for review", async () => {
        const id = await createComplete()

        const saved = await api.get(`/store/listings/${id}`, host)
        expect(saved.data.listing).toEqual(
          expect.objectContaining({
            ...REST,
            missing: [],
            photos: [expect.objectContaining({ url: expect.any(String) })],
          })
        )

        const product = await productOf(saved.data.listing.product_id)
        expect(product.variants[0].prices[0].amount).toEqual(285)
        expect(product.thumbnail).toEqual(saved.data.listing.photos[0].url)

        const submitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        expect(submitted.data.listing.status).toEqual("proposed")
        expect(submitted.data.listing.submitted_at).toBeTruthy()
        expect((await productOf(saved.data.listing.product_id)).status).toEqual(
          "proposed"
        )

        const customer = await getContainer()
          .resolve(Modules.CUSTOMER)
          .retrieveCustomer(hostId)
        expect(customer.metadata?.has_listing).toEqual(true)

        const listed = await api.get("/store/listings", host)
        expect(listed.data.listings.map((l: { id: string }) => l.id)).toEqual([id])
      })

      it("reorders and removes photos", async () => {
        const id = await createComplete()
        const added = await api.post(
          `/store/listings/${id}/photos`,
          { mime_type: "image/png", content: PNG },
          host
        )
        const [first, second] = added.data.listing.photos

        const res = await api.post(
          `/store/listings/${id}`,
          { photo_ids: [second.id] },
          host
        )
        expect(res.data.listing.photos).toEqual([second])
        const product = await productOf(res.data.listing.product_id)
        expect(product.images.map((i: { url: string }) => i.url)).toEqual([
          second.url,
        ])
        expect(first.id).not.toEqual(second.id)
      })

      it("rejects invalid data and files", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const id = created.data.listing.id

        const badZip = await api
          .post(`/store/listings/${id}`, { postal_code: "123" }, host)
          .catch(failed)
        expect(badZip.status).toEqual(400)

        const cheap = await api
          .post(`/store/listings/${id}`, { price: 10 }, host)
          .catch(failed)
        expect(cheap.status).toEqual(400)

        const notImage = await api
          .post(
            `/store/listings/${id}/photos`,
            { mime_type: "image/png", content: Buffer.from("hello").toString("base64") },
            host
          )
          .catch(failed)
        expect(notImage.status).toEqual(400)
      })

      it("won't submit an incomplete listing", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const res = await api
          .post(`/store/listings/${created.data.listing.id}/submit`, {}, host)
          .catch(failed)
        expect(res.status).toEqual(400)
        expect(res.data.message).toContain("location, pricing, photos")
      })

      it("hides a listing from other customers", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const id = created.data.listing.id

        for (const call of [
          () => api.get(`/store/listings/${id}`, other),
          () => api.post(`/store/listings/${id}`, { title: "Mine now" }, other),
          () => api.post(`/store/listings/${id}/submit`, {}, other),
        ]) {
          const res = await call().catch(failed)
          expect(res.status).toEqual(404)
        }
        expect((await api.get("/store/listings", other)).data.listings).toEqual([])
      })

      it("locks a listing while it is in review", async () => {
        const id = await createComplete()
        await api.post(`/store/listings/${id}/submit`, {}, host)

        const res = await api
          .post(`/store/listings/${id}`, { title: "Changed" }, host)
          .catch(failed)
        expect(res.status).toEqual(400)
      })
    })

    describe("availability", () => {
      // Calendar days from today on, so the dates stay inside the booking window
      const day = (offset: number) => {
        const d = new Date()
        d.setUTCDate(d.getUTCDate() + offset)
        return d.toISOString().slice(0, 10)
      }

      it("defaults to every night, a 6-month window and a day's notice", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        expect(created.data.listing).toEqual(
          expect.objectContaining({
            hosted_weekdays: [0, 1, 2, 3, 4, 5, 6],
            booking_window_months: 6,
            advance_notice_days: 1,
            availability_exceptions: [],
          })
        )
      })

      it("saves the weekly nights and replaces the exceptions", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const id = created.data.listing.id

        const saved = await api.post(
          `/store/listings/${id}`,
          {
            hosted_weekdays: [6, 0, 5, 5],
            booking_window_months: 12,
            advance_notice_days: 2,
            availability_exceptions: [
              { start_date: day(40), end_date: day(42), type: "available", note: "Holiday week" },
              { start_date: day(10), end_date: day(11), type: "unavailable" },
            ],
          },
          host
        )
        expect(saved.data.listing).toEqual(
          expect.objectContaining({
            hosted_weekdays: [0, 5, 6],
            booking_window_months: 12,
            advance_notice_days: 2,
            availability_exceptions: [
              {
                id: expect.stringMatching(/^avex_/),
                start_date: day(10),
                end_date: day(11),
                type: "unavailable",
                note: null,
              },
              expect.objectContaining({
                start_date: day(40),
                type: "available",
                note: "Holiday week",
              }),
            ],
          })
        )

        // Other steps leave them alone; a new set replaces the old one
        const titled = await api.post(`/store/listings/${id}`, { title: "Renamed" }, host)
        expect(titled.data.listing.availability_exceptions).toHaveLength(2)
        const replaced = await api.post(
          `/store/listings/${id}`,
          {
            availability_exceptions: [
              { start_date: day(20), end_date: day(20), type: "unavailable", note: "" },
            ],
          },
          host
        )
        expect(replaced.data.listing.availability_exceptions).toEqual([
          expect.objectContaining({ start_date: day(20), end_date: day(20), note: null }),
        ])
        const cleared = await api.post(
          `/store/listings/${id}`,
          { availability_exceptions: [] },
          host
        )
        expect(cleared.data.listing.availability_exceptions).toEqual([])
      })

      it("rejects invalid availability", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const id = created.data.listing.id

        for (const body of [
          { hosted_weekdays: [] },
          { hosted_weekdays: [7] },
          { booking_window_months: 5 },
          { advance_notice_days: 3 },
          // Last night before the first
          {
            availability_exceptions: [
              { start_date: day(5), end_date: day(4), type: "unavailable" },
            ],
          },
          // Not a calendar day
          {
            availability_exceptions: [
              { start_date: "2026-02-30", end_date: "2026-03-01", type: "unavailable" },
            ],
          },
          // Shares a night
          {
            availability_exceptions: [
              { start_date: day(5), end_date: day(8), type: "unavailable" },
              { start_date: day(8), end_date: day(9), type: "available" },
            ],
          },
          // Past the longest booking window
          {
            availability_exceptions: [
              { start_date: day(400), end_date: day(400), type: "unavailable" },
            ],
          },
        ]) {
          const res = await api.post(`/store/listings/${id}`, body, host).catch(failed)
          expect(res.status).toEqual(400)
        }
      })

      it("deletes the exceptions with the listing", async () => {
        const created = await api.post("/store/listings", DETAILS, host)
        const id = created.data.listing.id
        await api.post(
          `/store/listings/${id}`,
          {
            availability_exceptions: [
              { start_date: day(5), end_date: day(6), type: "unavailable" },
            ],
          },
          host
        )

        await api.delete(`/store/listings/${id}`, host)
        const left = await getContainer()
          .resolve("listing")
          .listAvailabilityExceptions({ listing_id: id })
        expect(left).toEqual([])
      })
    })

    describe("your listings", () => {
      const publish = async () => {
        const id = await createComplete()
        await api.post(`/store/listings/${id}/submit`, {}, host)
        await api.post(`/admin/listings/${id}/review`, { decision: "approve" }, admin)
        return id
      }

      it("closes a published listing into a draft that goes back through review", async () => {
        const id = await publish()

        const closed = await api.post(`/store/listings/${id}/close`, {}, host)
        expect(closed.data.listing.status).toEqual("draft")
        expect((await productOf(closed.data.listing.product_id)).status).toEqual(
          "draft"
        )

        const resubmitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        expect(resubmitted.data.listing.status).toEqual("proposed")

        const approved = await api.post(
          `/admin/listings/${id}/review`,
          { decision: "approve" },
          admin
        )
        expect(approved.data.listing.status).toEqual("published")
      })

      it("only closes published listings, and only the host's", async () => {
        const draft = await api.post("/store/listings", DETAILS, host)
        const notPublished = await api
          .post(`/store/listings/${draft.data.listing.id}/close`, {}, host)
          .catch(failed)
        expect(notPublished.status).toEqual(400)

        const id = await publish()
        const stranger = await api
          .post(`/store/listings/${id}/close`, {}, other)
          .catch(failed)
        expect(stranger.status).toEqual(404)
      })

      it("deletes a draft with its product", async () => {
        const id = await createComplete()
        const { product_id } = (await api.get(`/store/listings/${id}`, host)).data
          .listing

        const res = await api.delete(`/store/listings/${id}`, host)
        expect(res.data).toEqual({ id, object: "listing", deleted: true })
        expect((await api.get("/store/listings", host)).data.listings).toEqual([])
        expect(await productOf(product_id)).toBeUndefined()

        const gone = await api.get(`/store/listings/${id}`, host).catch(failed)
        expect(gone.status).toEqual(404)
      })

      it("deletes a listing in any status, but not another host's", async () => {
        const draft = await api.post("/store/listings", DETAILS, host)
        const stranger = await api
          .delete(`/store/listings/${draft.data.listing.id}`, other)
          .catch(failed)
        expect(stranger.status).toEqual(404)

        const id = await publish()
        const { product_id } = (await api.get(`/store/listings/${id}`, host)).data
          .listing
        const res = await api.delete(`/store/listings/${id}`, host)
        expect(res.data.deleted).toEqual(true)
        expect(await productOf(product_id)).toBeUndefined()
      })

      it("edits a published listing in place", async () => {
        const id = await publish()

        const res = await api.post(
          `/store/listings/${id}`,
          { title: "Cedar Ridge Cabin", price: 310 },
          host
        )
        expect(res.data.listing).toEqual(
          expect.objectContaining({
            status: "published",
            title: "Cedar Ridge Cabin",
            price: 310,
          })
        )
        expect((await productOf(res.data.listing.product_id)).status).toEqual(
          "published"
        )

        const noPhotos = await api
          .post(`/store/listings/${id}`, { photo_ids: [] }, host)
          .catch(failed)
        expect(noPhotos.status).toEqual(400)

        const resubmit = await api
          .post(`/store/listings/${id}/submit`, {}, host)
          .catch(failed)
        expect(resubmit.status).toEqual(400)
      })
    })

    describe("moderation", () => {
      it("lists listings in review with their host", async () => {
        const id = await createComplete()
        await api.post(`/store/listings/${id}/submit`, {}, host)
        await api.post("/store/listings", DETAILS, host)

        const res = await api.get("/admin/listings?status=proposed", admin)
        expect(res.data.count).toEqual(1)
        expect(res.data.listings[0]).toEqual(
          expect.objectContaining({
            id,
            status: "proposed",
            host: expect.objectContaining({ email: "host@example.com" }),
          })
        )
      })

      it("finds the listing of a product", async () => {
        const id = await createComplete()
        const submitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        await api.post("/store/listings", DETAILS, host)

        const res = await api.get(
          `/admin/listings?product_id=${submitted.data.listing.product_id}`,
          admin
        )
        expect(res.data.count).toEqual(1)
        expect(res.data.listings[0]).toEqual(
          expect.objectContaining({ id, status: "proposed" })
        )

        const none = await api.get("/admin/listings?product_id=prod_missing", admin)
        expect(none.data).toEqual(
          expect.objectContaining({ listings: [], count: 0 })
        )
      })

      it("rejects with a note, then approves the fixed listing", async () => {
        const id = await createComplete()
        await api.post(`/store/listings/${id}/submit`, {}, host)

        const noNote = await api
          .post(`/admin/listings/${id}/review`, { decision: "reject" }, admin)
          .catch(failed)
        expect(noNote.status).toEqual(400)

        const rejected = await api.post(
          `/admin/listings/${id}/review`,
          { decision: "reject", note: "Add a photo of the bedroom." },
          admin
        )
        expect(rejected.data.listing).toEqual(
          expect.objectContaining({
            status: "rejected",
            review_note: "Add a photo of the bedroom.",
          })
        )
        expect((await productOf(rejected.data.listing.product_id)).status).toEqual(
          "rejected"
        )

        // The host fixes it and sends it again
        await api.post(
          `/store/listings/${id}/photos`,
          { mime_type: "image/png", content: PNG },
          host
        )
        const resubmitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        expect(resubmitted.data.listing.status).toEqual("proposed")
        expect(resubmitted.data.listing.review_note).toBeNull()

        const approved = await api.post(
          `/admin/listings/${id}/review`,
          { decision: "approve" },
          admin
        )
        expect(approved.data.listing.status).toEqual("published")
        expect((await productOf(approved.data.listing.product_id)).status).toEqual(
          "published"
        )

        const again = await api
          .post(`/admin/listings/${id}/review`, { decision: "approve" }, admin)
          .catch(failed)
        expect(again.status).toEqual(400)
      })

      it("has its product's status", async () => {
        const id = await createComplete()
        const submitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        const productId = submitted.data.listing.product_id

        const withStatus = async (status: string) => {
          await api.post(`/admin/products/${productId}`, { status }, admin)
          return (await api.get(`/store/listings/${id}`, host)).data.listing
        }

        expect((await withStatus("published")).status).toEqual("published")
        // Unpublished by an admin: a draft, back in the store only after review
        expect((await withStatus("draft")).status).toEqual("draft")
        const reopen = await api.post(`/store/listings/${id}/submit`, {}, host)
        expect(reopen.data.listing.status).toEqual("proposed")
      })

      it("takes a reason when the product form rejects a listing", async () => {
        const id = await createComplete()
        const submitted = await api.post(`/store/listings/${id}/submit`, {}, host)
        const productId = submitted.data.listing.product_id

        const noReason = await api
          .post(`/admin/products/${productId}`, { status: "rejected" }, admin)
          .catch(failed)
        expect(noReason.status).toEqual(400)
        expect((await productOf(productId)).status).toEqual("proposed")

        await api.post(
          `/admin/products/${productId}`,
          { status: "rejected", additional_data: { review_note: "Add a bedroom photo." } },
          admin
        )
        const rejected = (await api.get(`/store/listings/${id}`, host)).data.listing
        expect(rejected).toEqual(
          expect.objectContaining({
            status: "rejected",
            review_note: "Add a bedroom photo.",
            reviewed_at: expect.any(String),
          })
        )

        // Saving the form again doesn't ask for a new reason
        const again = await api.post(
          `/admin/products/${productId}`,
          { status: "rejected", title: "Cedar Ridge" },
          admin
        )
        expect(again.status).toEqual(200)

        // The host fixes it; publishing on the form clears the note
        await api.post(`/store/listings/${id}/submit`, {}, host)
        await api.post(`/admin/products/${productId}`, { status: "published" }, admin)
        const published = (await api.get(`/store/listings/${id}`, host)).data.listing
        expect(published.status).toEqual("published")
        expect(published.review_note).toBeNull()
        expect(new Date(published.reviewed_at).getTime()).toBeGreaterThan(
          new Date(published.submitted_at).getTime()
        )
      })

      it("is not open to customers", async () => {
        const res = await api
          .get("/admin/listings", host)
          .catch(failed)
        expect(res.status).toEqual(401)
      })
    })
  },
})
