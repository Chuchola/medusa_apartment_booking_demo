import { MedusaService } from "@medusajs/framework/utils"

import Booking from "./models/booking"
import Message from "./models/message"
import ScheduledTransition from "./models/scheduled-transition"
import Transaction from "./models/transaction"
import Transition from "./models/transition"

class TransactionModuleService extends MedusaService({
  Transaction,
  Booking,
  Message,
  Transition,
  ScheduledTransition,
}) {}

export default TransactionModuleService
