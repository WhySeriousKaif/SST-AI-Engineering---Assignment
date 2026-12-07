import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

if (!process.env.TAVILY_API_KEY) {
  throw new Error("Missing TAVILY_API_KEY in .env");
}

export const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens: 1200,
});

console.log("LangChain Gemini model initialized:", model);
