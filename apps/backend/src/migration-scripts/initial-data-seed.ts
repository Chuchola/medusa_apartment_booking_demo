import { MedusaContainer } from "@medusajs/framework";
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies";
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
} from "@medusajs/framework/utils";
import { createListingWorkflow } from "../workflows/listings/create-listing";
import { updateListingWorkflow } from "../workflows/listings/update-listing";
import { submitListingWorkflow } from "../workflows/listings/submit-listing";
import { reviewListingWorkflow } from "../workflows/listings/review-listing";
import { productImages } from "../workflows/listings/utils";
import { LISTING_MODULE } from "../modules/listing";
import type ListingModuleService from "../modules/listing/service";
import {
  createApiKeysWorkflow,
  createCustomerAccountWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows";

export default async function initial_data_seed({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  );

  const countries = ["gb", "de", "dk", "se", "fr", "es", "it"];

  logger.info("Seeding store data...");
  const {
    result: [defaultSalesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        {
          name: "Default Sales Channel",
          description: "Created by Medusa",
        },
      ],
    },
  });

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "Default Publishable API Key",
          type: "publishable",
          created_by: "",
        },
      ],
    },
  });

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [defaultSalesChannel.id],
    },
  });

  const {
    result: [store],
  } = await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "Default Store",
          supported_currencies: [
            {
              currency_code: "eur",
              is_default: true,
            },
            {
              currency_code: "usd",
              is_default: false,
            },
          ],
          default_sales_channel_id: defaultSalesChannel.id,
        },
      ],
    },
  });

  logger.info("Seeding region data...");
  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Europe",
          currency_code: "eur",
          countries,
          payment_providers: ["pp_system_default"],
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
        {
          name: "United States",
          currency_code: "usd",
          countries: ["us"],
          payment_providers: ["pp_system_default"],
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
      ],
    },
  });
  const region = regionResult[0];
  logger.info("Finished seeding regions.");

  logger.info("Seeding tax regions...");
  await createTaxRegionsWorkflow(container).run({
    input: [...countries, "us"].map((country_code) => ({
      country_code,
      provider_id: "tp_system",
    })),
  });
  logger.info("Finished seeding tax regions.");

  logger.info("Seeding stock location data...");
  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "European Warehouse",
          address: {
            city: "Copenhagen",
            country_code: "DK",
            address_1: "",
          },
        },
      ],
    },
  });
  const stockLocation = stockLocationResult[0];

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_provider_id: "manual_manual",
    },
  });

  logger.info("Seeding fulfillment data...");
  // This is created by a migration script in core.
  const { data: shippingProfileResult } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const shippingProfile = shippingProfileResult[0];

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "European Warehouse delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Europe",
        geo_zones: [
          {
            country_code: "gb",
            type: "country",
          },
          {
            country_code: "de",
            type: "country",
          },
          {
            country_code: "dk",
            type: "country",
          },
          {
            country_code: "se",
            type: "country",
          },
          {
            country_code: "fr",
            type: "country",
          },
          {
            country_code: "es",
            type: "country",
          },
          {
            country_code: "it",
            type: "country",
          },
        ],
      },
    ],
  });

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_set_id: fulfillmentSet.id,
    },
  });

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Standard Shipping",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Standard",
          description: "Ship in 2-3 days.",
          code: "standard",
        },
        prices: [
          {
            currency_code: "usd",
            amount: 10,
          },
          {
            currency_code: "eur",
            amount: 10,
          },
          {
            region_id: region.id,
            amount: 10,
          },
        ],
        rules: [
          {
            attribute: "enabled_in_store",
            value: "true",
            operator: "eq",
          },
          {
            attribute: "is_return",
            value: "false",
            operator: "eq",
          },
        ],
      },
      {
        name: "Express Shipping",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Express",
          description: "Ship in 24 hours.",
          code: "express",
        },
        prices: [
          {
            currency_code: "usd",
            amount: 10,
          },
          {
            currency_code: "eur",
            amount: 10,
          },
          {
            region_id: region.id,
            amount: 10,
          },
        ],
        rules: [
          {
            attribute: "enabled_in_store",
            value: "true",
            operator: "eq",
          },
          {
            attribute: "is_return",
            value: "false",
            operator: "eq",
          },
        ],
      },
    ],
  });
  logger.info("Finished seeding fulfillment data.");

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [defaultSalesChannel.id],
    },
  });
  logger.info("Finished seeding stock location data.");

  logger.info("Seeding users...");
  const authModuleService = container.resolve(Modules.AUTH);

  const createUser = async (customer: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => {
    const { email, password, ...names } = customer;
    const { success, authIdentity, error } = await authModuleService.register(
      "emailpass",
      { body: { email, password } }
    );
    if (!success || !authIdentity) {
      throw new Error(`Could not register ${email}: ${error}`);
    }
    const { result } = await createCustomerAccountWorkflow(container).run({
      input: {
        authIdentityId: authIdentity.id,
        customerData: { email, ...names },
      },
    });
    return result;
  };

  await createUser({
    email: "customer@site.com",
    password: "Customer",
    first_name: "Alex",
    last_name: "Mercer",
  });
  const provider = await createUser({
    email: "provider@site.com",
    password: "Provider",
    first_name: "Elena",
    last_name: "Vance",
  });
  logger.info("Finished seeding users.");

  logger.info("Seeding published listings...");
  const listings = [
    {
      title: "Pine Hollow A-Frame",
      description:
        "A quiet A-frame cabin among tall pines, a short walk from the lake. Wake up to birdsong, cook in the full kitchen and end the day by the firepit.",
      property_type: "aframe",
      guests: 4,
      bedrooms: 2,
      beds: 2,
      baths: 1,
      price: 220,
      address_1: "1420 Pine Hollow Road",
      address_2: null,
      city: "South Lake Tahoe",
      province: "CA",
      postal_code: "96150",
      amenities: ["Fireplace", "Wi-Fi", "Full kitchen", "Firepit", "Lake or river access"],
      cleaning_fee: 60,
      // Files in apps/backend/static
      photos: [
        "1796833041255-listing-lst_01M9DSCHH2PYDKXK0N98JD9AT7-1796833041238.jpg",
        "1796833041442-listing-lst_01M9DSCHH2PYDKXK0N98JD9AT7-1796833041427.jpg",
        "1796833041580-listing-lst_01M9DSCHH2PYDKXK0N98JD9AT7-1796833041566.jpg",
        "1796833041709-listing-lst_01M9DSCHH2PYDKXK0N98JD9AT7-1796833041697.jpg",
        "1796833041865-listing-lst_01M9DSCHH2PYDKXK0N98JD9AT7-1796833041851.jpg",
      ],
    },
    {
      title: "Blue Ridge Stone Cottage",
      description:
        "A restored stone cottage on a hillside above the valley, with a hot tub on the porch, a wood stove inside and hiking trails starting at the gate.",
      property_type: "cottage",
      guests: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1,
      price: 180,
      address_1: "87 Ridgecrest Lane",
      address_2: "Cottage B",
      city: "Asheville",
      province: "NC",
      postal_code: "28801",
      amenities: ["Hot tub", "Fireplace", "Wi-Fi", "Hiking trail", "Self check-in"],
      cleaning_fee: 45,
      // Files in apps/backend/static
      photos: [
        "1796833023810-listing-lst_01M9DSCHSKFTAWHJZ6C3CZZAZC-1796833023781.jpg",
        "1796833024055-listing-lst_01M9DSCHSKFTAWHJZ6C3CZZAZC-1796833024030.jpg",
        "1796833024258-listing-lst_01M9DSCHSKFTAWHJZ6C3CZZAZC-1796833024232.jpg",
        "1796833024440-listing-lst_01M9DSCHSKFTAWHJZ6C3CZZAZC-1796833024423.jpg",
        "1796833024639-listing-lst_01M9DSCHSKFTAWHJZ6C3CZZAZC-1796833024621.jpg",
      ],
    },
  ];

  // The photos are files kept in the repo (static): the listings point at
  // them instead of uploading copies, so seeding again doesn't add files to
  // static, and they are marked seeded so deleting them keeps the files
  const fileModuleService = container.resolve(Modules.FILE);
  const listingModuleService: ListingModuleService =
    container.resolve(LISTING_MODULE);

  for (const { title, description, property_type, guests, bedrooms, beds, baths, photos: photoFiles, ...details } of listings) {
    const { result: listing } = await createListingWorkflow(container).run({
      input: {
        customer_id: provider.id,
        title,
        description,
        property_type,
        guests,
        bedrooms,
        beds,
        baths,
      },
    });
    await updateListingWorkflow(container).run({
      input: {
        listing_id: listing.id,
        customer_id: provider.id,
        data: details,
      },
    });

    const photos = await Promise.all(
      photoFiles.map((file) => fileModuleService.retrieveFile(file))
    ).then((files) => files.map(({ id, url }) => ({ id, url, seeded: true })));
    // photos is a json column, typed as an object
    await listingModuleService.updateListings({
      id: listing.id,
      photos: photos as unknown as Record<string, unknown>,
    });
    const {
      data: [{ product }],
    } = await query.graph({
      entity: "listing",
      fields: ["product.id"],
      filters: { id: listing.id },
    });
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: product!.id },
        update: productImages(photos),
      },
    });

    // Published the way a real one is: the host submits it for review and
    // moderation approves it
    await submitListingWorkflow(container).run({
      input: { listing_id: listing.id, customer_id: provider.id },
    });
    await reviewListingWorkflow(container).run({
      input: { listing_id: listing.id, decision: "approve" },
    });
  }
  logger.info("Finished seeding published listings.");
}
