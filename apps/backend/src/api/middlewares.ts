import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from '@medusajs/framework/http'

import {
  AdminGetListingsParams,
  AdminReviewListing,
} from './admin/listings/validators'
import {
  StoreAddListingPhoto,
  StoreCreateListing,
  StoreUpdateListing,
} from './store/listings/validators'
import { StoreGetStaysParams } from './store/stays/validators'
import {
  StoreCreateTransaction,
  StoreCreateTransactionMessage,
  StoreGetTransactionsParams,
} from './store/transactions/validators'

import { z } from '@medusajs/framework/zod'

import { requireReviewNote } from './utils/require-review-note'
import { StoreUpdateCustomerAvatar } from './store/customers/me/avatar/validators'
import { StoreUpdateCustomerPassword } from './store/customers/me/password/validators'

export default defineMiddlewares({
  routes: [
    // Password change from account settings: checks the current password first
    {
      method: ['POST'],
      matcher: '/store/customers/me/password',
      middlewares: [
        authenticate('customer', ['session', 'bearer']),
        validateAndTransformBody(StoreUpdateCustomerPassword),
      ],
    },
    // Profile photo from account settings: base64 image, so the body limit is raised
    {
      method: ['POST'],
      matcher: '/store/customers/me/avatar',
      bodyParser: { sizeLimit: '3mb' },
      middlewares: [
        authenticate('customer', ['session', 'bearer']),
        validateAndTransformBody(StoreUpdateCustomerAvatar),
      ],
    },
    {
      method: ['DELETE'],
      matcher: '/store/customers/me/avatar',
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    // Public stay search (published listings only)
    {
      method: ['GET'],
      matcher: '/store/stays',
      middlewares: [validateAndTransformQuery(StoreGetStaysParams, {})],
    },
    // Listings: every signed-in customer can host
    {
      matcher: '/store/listings*',
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      method: ['POST'],
      matcher: '/store/listings',
      middlewares: [validateAndTransformBody(StoreCreateListing)],
    },
    {
      method: ['POST'],
      matcher: '/store/listings/:id',
      middlewares: [validateAndTransformBody(StoreUpdateListing)],
    },
    // Listing photos: one base64 image per request, so the body limit is raised
    {
      method: ['POST'],
      matcher: '/store/listings/:id/photos',
      bodyParser: { sizeLimit: '8mb' },
      middlewares: [validateAndTransformBody(StoreAddListingPhoto)],
    },
    // Inbox: conversations between a guest and a host (transactions)
    {
      matcher: '/store/transactions*',
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      method: ['GET'],
      matcher: '/store/transactions',
      middlewares: [validateAndTransformQuery(StoreGetTransactionsParams, {})],
    },
    {
      method: ['POST'],
      matcher: '/store/transactions',
      middlewares: [validateAndTransformBody(StoreCreateTransaction)],
    },
    {
      method: ['POST'],
      matcher: '/store/transactions/:id/messages',
      middlewares: [validateAndTransformBody(StoreCreateTransactionMessage)],
    },
    // Listing moderation (admin routes require a signed-in user by default)
    {
      method: ['GET'],
      matcher: '/admin/listings',
      middlewares: [validateAndTransformQuery(AdminGetListingsParams, {})],
    },
    {
      method: ['POST'],
      matcher: '/admin/listings/:id/review',
      middlewares: [validateAndTransformBody(AdminReviewListing)],
    },
    // Rejecting a listing's product on the product form takes a reason for the
    // host (src/workflows/hooks/listing-review-note.ts saves it)
    {
      method: ['POST'],
      matcher: '/admin/products/:id',
      additionalDataValidator: {
        review_note: z.string().trim().max(1000).nullish(),
      },
      middlewares: [requireReviewNote],
    },
    // The product index declares filterable `status` and `sales_channel_ids`, so
    // the route narrows it to published products in the key's sales channels.
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
  ],
})
