import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses,
} from "./expenseService.js";

export const getTotalExpensesTool = tool(
  async () => {
    console.log("Custom Tool Called [get_total_expenses]: {}");
    return JSON.stringify(calculateTotalExpenses());
  },
  {
    name: "get_total_expenses",
    description:
      "Get the overall total expenditure in INR across all recorded expenses for the month.",
    schema: z.object({}),
  }
);

export const getCategoryExpensesTool = tool(
  async (input) => {
    console.log("Custom Tool Called [get_category_expenses]:", input);
    return JSON.stringify(calculateCategoryExpenses(input.category));
  },
  {
    name: "get_category_expenses",
    description:
      "Get total spending in INR for a single expense category (e.g., food, travel, shopping, entertainment, utilities) or check if a category exists.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe("The expense category name to look up"),
    }),
  }
);

export const getExpenseBreakdownTool = tool(
  async () => {
    console.log("Custom Tool Called [get_expense_breakdown]: {}");
    return JSON.stringify(calculateExpenseBreakdown());
  },
  {
    name: "get_expense_breakdown",
    description:
      "Get spending grouped by every category (sorted highest to lowest), including percentages and the highest spending category. Use this for comparisons, highest category questions, or budgeting/saving advice.",
    schema: z.object({}),
  }
);

export const getBudgetStatusTool = tool(
  async (input) => {
    console.log("Custom Tool Called [get_budget_status]:", input);
    return JSON.stringify(calculateBudgetStatus(input.proposedAmount));
  },
  {
    name: "get_budget_status",
    description:
      "Get monthly budget, total spent, and remaining balance in INR. Optionally pass proposedAmount to check deterministically if an additional purchase fits inside the remaining budget.",
    schema: z.object({
      proposedAmount: z
        .number()
        .positive()
        .optional()
        .describe("Optional proposed extra expense amount in INR to check against remaining budget"),
    }),
  }
);

// Bonus tool factory: enforces explicit backend authorization (allowWrite boolean)
export function createAddExpenseTool(allowWrite) {
  return tool(
    async (input) => {
      console.log("Custom Tool Called [add_expense]:", input, "allowWrite=", allowWrite);
      if (allowWrite !== true) {
        return JSON.stringify({
          authorized: false,
          error:
            "Write denied: explicit user authorization (allowWrite: true in request) is required before modifying expenses.",
        });
      }
      const result = addExpenseRecord(input);
      return JSON.stringify({ authorized: true, ...result });
    },
    {
      name: "add_expense",
      description:
        "Add a new expense record in INR to the in-memory monthly list. Only use when the user explicitly asks to add/record a new expense.",
      schema: z.object({
        category: z.string().trim().min(1).describe("Expense category (e.g., food, travel)"),
        amount: z.number().finite().positive().describe("Positive expense amount in INR"),
      }),
    }
  );
}