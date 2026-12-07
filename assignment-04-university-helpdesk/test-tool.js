import {
  findUniversityInformation,
  getUniversityInformationTool,
} from "./helpdeskTool.js";

console.log("1. Pure JS (valid):", findUniversityInformation("  FEES "));
console.log("2. Pure JS (unknown):", findUniversityInformation("hostel wifi"));

console.log(
  "3. Tool invoke (valid):",
  await getUniversityInformationTool.invoke({ topic: "attendance" })
);
console.log(
  "4. Tool invoke (unknown):",
  await getUniversityInformationTool.invoke({ topic: "wifi" })
);

try {
  // Should fail Zod validation because topic is a number, not a string
  await getUniversityInformationTool.invoke({ topic: 123 });
} catch (error) {
  console.log("5. Tool invoke (invalid type rejected by Zod):", error.message);
}