import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

// Set by jest.config.js: tests upload into a temporary folder, removed after
// the run, instead of leaving files in ./static
const testUploadDir = process.env.TEST_UPLOAD_DIR

module.exports = defineConfig({
  // The admin is served by apps/dashboard (a copy of @medusajs/dashboard)
  admin: {
    disable: true,
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  // Stays posted by hosts, linked to a product and to the host customer
  modules: [
    { resolve: './src/modules/listing' },
    // Deals between guests and hosts: bookings, messages, state history
    // (docs/booking-architecture.md)
    { resolve: './src/modules/transaction' },
    ...(testUploadDir
      ? [
          {
            resolve: '@medusajs/medusa/file',
            options: {
              providers: [
                {
                  resolve: '@medusajs/medusa/file-local',
                  id: 'local',
                  options: {
                    upload_dir: testUploadDir,
                    private_upload_dir: testUploadDir,
                  },
                },
              ],
            },
          },
        ]
      : []),
  ],
})
