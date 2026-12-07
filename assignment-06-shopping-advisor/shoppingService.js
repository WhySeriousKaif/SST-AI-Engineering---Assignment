export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const CATEGORY_ALIASES = {
  laptops: "laptop",
  accessory: "accessories",
};

/**
 * Safely convert RAM strings like "16GB" into numeric GB, or null when absent.
 */
export function parseRamGB(ramValue) {
  if (typeof ramValue !== "string") return null;
  const match = ramValue.trim().match(/^(\d+)\s*gb$/i);
  return match ? Number(match[1]) : null;
}

function formatProduct(product) {
  return {
    ...product,
    currency: "INR",
    inStock: product.stock > 0,
    ramGB: parseRamGB(product.ram),
  };
}

export function searchProductByName(productName) {
  const term = typeof productName === "string" ? productName.trim().toLowerCase() : "";
  if (!term) {
    return { found: false, matches: [], message: "Product name cannot be empty." };
  }

  const exact = products.find((p) => p.name.toLowerCase() === term);
  if (exact) {
    return { found: true, matches: [formatProduct(exact)] };
  }

  const partial = products.filter((p) => p.name.toLowerCase().includes(term));
  if (partial.length === 0) {
    return {
      found: false,
      matches: [],
      message: `No product named '${productName.trim()}' found in the store catalog.`,
    };
  }

  return { found: true, matches: partial.map(formatProduct) };
}

export function filterStoreProducts({ category, maxPrice, minRamGB }) {
  const rawCategory = typeof category === "string" ? category.trim().toLowerCase() : "";
  const normalizedCategory = CATEGORY_ALIASES[rawCategory] || rawCategory;

  const matches = products.filter((p) => {
    const matchesCategory =
      !normalizedCategory || p.category.toLowerCase() === normalizedCategory;

    // Preserve 0 as a valid maxPrice bound and make maxPrice inclusive
    const matchesMaxPrice = maxPrice === undefined || p.price <= maxPrice;

    const productRamGB = parseRamGB(p.ram);
    const matchesRam =
      minRamGB === undefined || (productRamGB !== null && productRamGB >= minRamGB);

    return matchesCategory && matchesMaxPrice && matchesRam;
  });

  return {
    currency: "INR",
    count: matches.length,
    products: matches.map(formatProduct),
  };
}

export function checkProductStock(productName) {
  const result = searchProductByName(productName);
  if (!result.found) {
    return {
      found: false,
      productName: typeof productName === "string" ? productName.trim() : "",
      message: result.message,
    };
  }

  return {
    found: true,
    items: result.matches.map((p) => ({
      name: p.name,
      price: p.price,
      currency: "INR",
      stock: p.stock,
      inStock: p.stock > 0,
      status: p.stock > 0 ? `In stock (${p.stock} available)` : "Out of stock",
    })),
  };
}

/**
 * Deterministic bundle pricing, stock check, and optional budget check.
 */
export function calculateBundleCost({ items, budget }) {
  const lineItems = [];
  const errors = [];
  let totalCost = 0;

  for (const entry of items) {
    const quantity = entry.quantity ?? 1;
    const lookup = searchProductByName(entry.productName);

    if (!lookup.found || lookup.matches.length !== 1) {
      errors.push(`Could not uniquely match product '${entry.productName}'.`);
      continue;
    }

    const product = lookup.matches[0];
    const lineTotal = product.price * quantity;
    totalCost += lineTotal;

    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal,
      stockAvailable: product.stock,
      sufficientStock: product.stock >= quantity,
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors, currency: "INR" };
  }

  const allInStock = lineItems.every((item) => item.sufficientStock);
  const response = {
    valid: true,
    currency: "INR",
    items: lineItems,
    totalCost,
    allInStock,
  };

  if (budget !== undefined) {
    const difference = budget - totalCost;
    response.budget = budget;
    response.withinBudget = difference >= 0;
    response.remainingBudget = difference >= 0 ? difference : 0;
    response.exceedsBudgetBy = difference < 0 ? Math.abs(difference) : 0;
  }

  return response;
}
