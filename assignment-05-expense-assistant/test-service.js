import {
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses,
} from "./expenseService.js";

console.log("Total (expect 13500):", calculateTotalExpenses());
console.log("Food (expect 2200):", calculateCategoryExpenses("food"));
console.log("Rent (expect found: false):", calculateCategoryExpenses("rent"));
console.log("Breakdown (expect shopping 5500 highest):", calculateExpenseBreakdown());
console.log("Budget + 8000 (expect exceedsBy 1500):", calculateBudgetStatus(8000));