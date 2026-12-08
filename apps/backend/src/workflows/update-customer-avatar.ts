import {
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  deleteFilesWorkflow,
  updateCustomersWorkflow,
  uploadFilesWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"

export type UpdateCustomerAvatarInput = {
  customer_id: string
  // A new photo; null removes the current one
  file: { filename: string; mime_type: string; content: string } | null
}

// Stores the profile photo with the File Module and keeps its URL and file id in
// customer.metadata (avatar_url, avatar_file_id). The previous photo is deleted
// only after the customer points at the new one.
export const updateCustomerAvatarWorkflow = createWorkflow(
  "update-customer-avatar",
  (input: UpdateCustomerAvatarInput) => {
    const { data: customers } = useQueryGraphStep({
      entity: "customer",
      fields: ["id", "metadata"],
      filters: { id: input.customer_id },
      options: { throwIfKeyNotFound: true },
    })

    const uploaded = when({ input }, ({ input }) => !!input.file).then(() =>
      uploadFilesWorkflow.runAsStep({
        input: transform({ input }, ({ input }) => ({
          files: [
            {
              filename: input.file!.filename,
              mimeType: input.file!.mime_type,
              content: input.file!.content,
              access: "public" as const,
            },
          ],
        })),
      })
    )

    const update = transform(
      { input, customers, uploaded },
      ({ input, customers, uploaded }) => {
        const metadata = (customers[0]?.metadata ?? {}) as Record<
          string,
          unknown
        >
        const file = uploaded?.[0]
        return {
          selector: { id: input.customer_id },
          update: {
            metadata: {
              ...metadata,
              // Empty strings, not missing keys: metadata updates merge
              avatar_url: file?.url ?? "",
              avatar_file_id: file?.id ?? "",
            },
          },
          previousFileId: (metadata.avatar_file_id as string) || null,
        }
      }
    )

    const updated = updateCustomersWorkflow.runAsStep({
      input: transform({ update }, ({ update }) => ({
        selector: update.selector,
        update: update.update,
      })),
    })

    when({ update }, ({ update }) => !!update.previousFileId).then(() => {
      deleteFilesWorkflow.runAsStep({
        input: transform({ update }, ({ update }) => ({
          ids: [update.previousFileId!],
        })),
      })
    })

    const avatarUrl = transform({ updated }, ({ updated }) =>
      (updated[0]?.metadata?.avatar_url as string) || null
    )

    return new WorkflowResponse({ avatar_url: avatarUrl })
  }
)
