import { Module } from "@medusajs/framework/utils"

import TransactionModuleService from "./service"

export const TRANSACTION_MODULE = "transaction"

export default Module(TRANSACTION_MODULE, {
  service: TransactionModuleService,
})
