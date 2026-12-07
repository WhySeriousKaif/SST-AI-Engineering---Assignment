import { llm } from "./01-sdk-client.js";



const result = await llm.invoke("What is a closure in one sentence?");

console.log("Full AIMessage object:\n", result);
console.log("\nExtracted text:\n", result.text);