import express from "express";

import { buildEvaluationPrompt } from "./promptBuilder.js";
import { llm } from "./01-sdk-client.js";


const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// Safely extract plain text from a LangChain AIMessage
function extractMessageText(aiMessage) {

  if (!aiMessage) return "";

  if (typeof aiMessage.text === "string" && aiMessage.text.trim()) {
    return aiMessage.text.trim();
  }
  if (typeof aiMessage.content === "string") {
    return aiMessage.content.trim();
  }
  if (Array.isArray(aiMessage.content)) {
    return aiMessage.content
      .map((block) => (typeof block === "string" ? block : block?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

app.post("/interview/evaluate", async (req, res) => {
  const {
    topic,
    difficulty,
    question,
    candidateAnswer,
    referenceAnswer,
  } = req.body ?? {};

  // STEP 1 — Validate all required fields BEFORE calling Gemini via LangChain
  const requiredFields = { topic, difficulty, question, candidateAnswer };

  for (const [fieldName, value] of Object.entries(requiredFields)) {
    if (!isNonEmptyString(value)) {
      return res.status(400).json({
        error: `A non-empty string is required for '${fieldName}'`,
      });
    }
  }

  // Optional bonus field validation: if provided, it must be a non-empty string
  if (referenceAnswer !== undefined && !isNonEmptyString(referenceAnswer)) {
    return res.status(400).json({
      error: "'referenceAnswer' must be a non-empty string when provided",
    });
  }

  try {
    // STEP 2 — Build the rubric-grounded evaluation prompt
    const prompt = buildEvaluationPrompt({
      topic,
      difficulty,
      question,
      candidateAnswer,
      referenceAnswer,
    });

    // STEP 3 — Invoke LangChain chat model (returns AIMessage)
    const result = await llm.invoke(prompt);

    // STEP 4 — Extract text and reject empty answers as upstream 502 failures
    const answer = extractMessageText(result);

    if (!answer) {
      console.error("LangChain returned an empty response");
      return res.status(502).json({
        error: "AI service returned an empty response",
      });
    }

    // STEP 5 — Return the exact assignment JSON contract
    return res.status(200).json({ response: answer });
  } 
  catch (error) {
    console.error("LangChain call failed:", error.message);
    return res.status(502).json({
      error: "AI service failed",
    });
  }
});

const PORT = process.env.PORT || 8083;
app.listen(PORT, () => {
  console.log(`Interview Evaluator running on port ${PORT}`);
});