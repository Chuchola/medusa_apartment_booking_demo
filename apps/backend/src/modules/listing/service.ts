import { MedusaService } from "@medusajs/framework/utils"

import AvailabilityException from "./models/availability-exception"
import Listing from "./models/listing"

class ListingModuleService extends MedusaService({
  Listing,
  AvailabilityException,
}) {}

export default ListingModuleService
