import {
  calculateBundleCost,
  checkProductStock,
  filterStoreProducts,
  searchProductByName,
} from "./shoppingService.js";

console.log("1. MacBook:", JSON.stringify(searchProductByName("MacBook Air")));
console.log("2. Unknown:", JSON.stringify(searchProductByName("HP Pavilion")));
console.log(
  "3. Laptops <= 60000:",
  JSON.stringify(filterStoreProducts({ category: "laptop", maxPrice: 60000 }))
);
console.log(
  "4. Laptops <= 60000 & >= 16GB:",
  JSON.stringify(
    filterStoreProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 })
  )
);
console.log(
  "5. Accessories with minRamGB=16 (expect 0):",
  JSON.stringify(filterStoreProducts({ category: "accessories", minRamGB: 16 }))
);
console.log("6. Dell stock (expect 0):", JSON.stringify(checkProductStock("Dell Inspiron")));
console.log(
  "7. Bundle:",
  JSON.stringify(
    calculateBundleCost({
      items: [
        { productName: "Lenovo IdeaPad", quantity: 1 },
        { productName: "Logitech Mouse", quantity: 1 },
        { productName: "Mechanical Keyboard", quantity: 1 },
      ],
      budget: 60000,
    })
  )
);
