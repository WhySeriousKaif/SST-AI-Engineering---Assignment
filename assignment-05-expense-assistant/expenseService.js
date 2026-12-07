export const MONTHLY_BUDGET_INR = 20000;

const initialExpenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

// In-memory store (resets on server restart)
const expenses = initialExpenses.map((item) => ({ ...item }));

export function calculateTotalExpenses(list = expenses) {
  const totalSpent = list.reduce((sum, item) => sum + item.amount, 0);
  return {
    currency: "INR",
    totalSpent,
    transactionCount: list.length,
  };
}

export function calculateCategoryExpenses(rawCategory, list = expenses) {
  const normalized = typeof rawCategory === "string" ? rawCategory.trim().toLowerCase() : "";
  if (!normalized) {
    return {
      found: false,
      category: "",
      currency: "INR",
      total: 0,
      message: "Category cannot be empty.",
    };
  }

  const matching = list.filter(
    (item) => item.category.toLowerCase() === normalized
  );

  if (matching.length === 0) {
    return {
      found: false,
      category: normalized,
      currency: "INR",
      total: 0,
      transactionCount: 0,
      message: `No recorded expenses found for category '${normalized}'.`,
    };
  }

  const total = matching.reduce((sum, item) => sum + item.amount, 0);
  return {
    found: true,
    category: normalized,
    currency: "INR",
    total,
    transactionCount: matching.length,
  };
}

export function calculateExpenseBreakdown(list = expenses) {
  const { totalSpent } = calculateTotalExpenses(list);

  // Accumulate amounts (NOT record counts) per category
  const totalsByCategory = list.reduce((acc, item) => {
    const key = item.category.toLowerCase();
    acc[key] = (acc[key] || 0) + item.amount;
    return acc;
  }, {});

  const breakdown = Object.entries(totalsByCategory)
    .map(([category, total]) => ({
      category,
      total,
      percentageOfSpend:
        totalSpent > 0 ? Number(((total / totalSpent) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    currency: "INR",
    totalSpent,
    highestCategory: breakdown[0] ?? null,
    breakdown,
  };
}

export function calculateBudgetStatus(proposedAmount, list = expenses, budget = MONTHLY_BUDGET_INR) {
  const { totalSpent } = calculateTotalExpenses(list);
  const remainingBalance = budget - totalSpent;

  const status = {
    currency: "INR",
    monthlyBudget: budget,
    totalSpent,
    remainingBalance,
    isOverBudget: remainingBalance < 0,
  };

  if (proposedAmount !== undefined) {
    const projectedTotal = totalSpent + proposedAmount;
    const balanceAfterPurchase = budget - projectedTotal;
    status.proposedAmount = proposedAmount;
    status.projectedTotal = projectedTotal;
    status.canAfford = balanceAfterPurchase >= 0;
    status.remainingAfterPurchase = balanceAfterPurchase >= 0 ? balanceAfterPurchase : 0;
    status.exceedsBy = balanceAfterPurchase < 0 ? Math.abs(balanceAfterPurchase) : 0;
  }

  return status;
}

// Bonus helper: validates positive finite number; authorization is enforced by caller/tool
export function addExpenseRecord({ category, amount }) {
  const normalizedCategory = typeof category === "string" ? category.trim().toLowerCase() : "";
  if (!normalizedCategory) {
    throw new Error("Category must be a non-empty string.");
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be a positive finite number.");
  }

  const newRecord = {
    id: expenses.length + 1,
    category: normalizedCategory,
    amount,
  };
  expenses.push(newRecord);
  return {
    added: newRecord,
    note: "Saved in memory only; changes reset when the server restarts.",
    updatedBudgetStatus: calculateBudgetStatus(undefined, expenses),
  };
}