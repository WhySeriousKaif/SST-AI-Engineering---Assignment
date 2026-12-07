import { tool } from "@langchain/core/tools";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import {
  calculateBundleCost,
  checkProductStock,
  filterStoreProducts,
  searchProductByName,
} from "./shoppingService.js";

export const searchProductTool = tool(
  async (input) => {
    console.log("Custom Tool Called [search_product]:", input);
    return JSON.stringify(searchProductByName(input.productName));
  },
  {
    name: "search_product",
    description:
      "Look up a specific product by name in our internal store catalog to get its price (INR), RAM, category, and stock.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Exact or partial product name to look up in the store catalog"),
    }),
  }
);

export const filterProductsTool = tool(
  async (input) => {
    console.log("Custom Tool Called [filter_products]:", input);
    return JSON.stringify(filterStoreProducts(input));
  },
  {
    name: "filter_products",
    description:
      "Filter internal store products by category ('laptop' or 'accessories'), optional inclusive maxPrice in INR, and optional minRamGB (numeric GB, e.g., 8 or 16). Returns matching products with stock metadata.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe("Product category: 'laptop' or 'accessories'"),
      maxPrice: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional maximum inclusive price in INR"),
      minRamGB: z
        .number()
        .finite()
        .positive()
        .optional()
        .describe("Optional minimum RAM in GB as a number (e.g., 16 for 16GB)"),
    }),
  }
);

export const checkStockTool = tool(
  async (input) => {
    console.log("Custom Tool Called [check_stock]:", input);
    return JSON.stringify(checkProductStock(input.productName));
  },
  {
    name: "check_stock",
    description:
      "Check whether a specific product is currently in stock in our store and how many units are available.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Product name to check availability for"),
    }),
  }
);

export const calculateBundleCostTool = tool(
  async (input) => {
    console.log("Custom Tool Called [calculate_bundle_cost]:", input);
    return JSON.stringify(calculateBundleCost(input));
  },
  {
    name: "calculate_bundle_cost",
    description:
      "Calculate the exact combined INR cost, stock feasibility, and optional budget fit for multiple store products and quantities.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1).describe("Store product name"),
            quantity: z.number().int().positive().default(1).describe("Positive integer quantity"),
          })
        )
        .min(1)
        .describe("List of products and quantities to sum"),
      budget: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional total budget in INR to check against"),
    }),
  }
);

export const externalSearchTool = new TavilySearch({
  maxResults: 5,
  topic: "general",
  searchDepth: "basic",
});
