import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from '@medusajs/framework/http'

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
