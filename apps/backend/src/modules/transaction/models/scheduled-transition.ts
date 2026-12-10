import { model } from "@medusajs/framework/utils"

import { SCHEDULED_TRANSITION_STATUSES } from "../constants"
import Transaction from "./transaction"

// A transition to run later, by a cron job (src/jobs/) as actor "system":
// expiring a request the host did not answer, completing a stay on check-out
// day. Named so it is not mistaken for Medusa's jobs.
const ScheduledTransition = model
  .define("scheduled_transition", {
    id: model.id({ prefix: "strn" }).primaryKey(),
    // One of TRANSITIONS, e.g. expire
    transition: model.text(),
    // Run no earlier than this
    run_at: model.dateTime(),
    status: model.enum([...SCHEDULED_TRANSITION_STATUSES]).default("scheduled"),
    attempts: model.number().default(0),
    last_error: model.text().nullable(),
    transaction: model.belongsTo(() => Transaction, {
      mappedBy: "scheduled_transitions",
    }),
  })
  .indexes([
    // The cron job picks status = scheduled and run_at <= now()
    { on: ["status", "run_at"] },
    { on: ["transaction_id"] },
  ])

export default ScheduledTransition
