import { AuthEvents, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"

const PROVIDER = "emailpass"

export type UpdateCustomerPasswordInput = {
  auth_identity_id: string
  current_password: string
  new_password: string
}

// Checks the current password, then stores the new one. The built-in
// /auth/customer/emailpass/update route only accepts reset-password tokens, so a
// signed-in customer changing their password from settings goes through here.
export const updateCustomerPasswordStep = createStep(
  "update-customer-password",
  async (input: UpdateCustomerPasswordInput, { container }) => {
    const authModule = container.resolve(Modules.AUTH)

    const [providerIdentity] = await authModule.listProviderIdentities(
      { auth_identity_id: input.auth_identity_id, provider: PROVIDER },
      { select: ["entity_id"] }
    )

    if (!providerIdentity) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "This account signs in without a password."
      )
    }

    const email = providerIdentity.entity_id

    const check = await authModule.authenticate(PROVIDER, {
      body: { email, password: input.current_password },
    })

    if (!check.success) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Your current password is incorrect."
      )
    }

    const update = await authModule.updateProvider(PROVIDER, {
      entity_id: email,
      password: input.new_password,
    })

    if (!update.success) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        update.error || "The password could not be updated."
      )
    }

    return new StepResponse({ email })
  }
)

export const updateCustomerPasswordWorkflow = createWorkflow(
  "update-customer-password",
  (input: UpdateCustomerPasswordInput) => {
    const result = updateCustomerPasswordStep(input)

    const eventData = transform({ input }, ({ input }) => ({
      auth_identity_id: input.auth_identity_id,
      provider: PROVIDER,
    }))

    emitEventStep({
      eventName: AuthEvents.CREDENTIALS_UPDATED,
      data: eventData,
    })

    return new WorkflowResponse(result)
  }
)
