import express from "express";
import { buildCareerPrompt, careerAgent } from "./carrenAgent.js";


const app = express();
app.use(express.json());

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function extractMessageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text.trim()) {
    return message.text.trim();
  }
  if (typeof message.content === "string") {
    return message.content.trim();
  }
  if (Array.isArray(message.content)) {
    return message.content
      .map((block) => (typeof block === "string" ? block : block?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

// Logs tool calls in server terminal (proves tool execution without leaking raw messages to clients)
function logAgentExecution(messages = []) {
  for (const msg of messages) {
    if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
      console.log("Agent requested tool:", JSON.stringify(msg.tool_calls));
    }
    const msgType = msg.type || msg._getType?.();
    if (msgType === "tool") {
      console.log(`Tool executed [${msg.name || "search"}] -> result received`);
    }
  }
}

app.post("/career/analyze", async (req, res) => {
  const {
    targetRole,
    currentSkills,
    experienceLevel,
    location,
    weeksAvailable = 4, // Bonus field defaults to 4 weeks
  } = req.body ?? {};

  // STEP 1 — Validate string fields
  const requiredStrings = { targetRole, experienceLevel, location };
  for (const [field, value] of Object.entries(requiredStrings)) {
    if (!isNonEmptyString(value)) {
      return res.status(400).json({
        error: `A non-empty string is required for '${field}'`,
      });
    }
  }

  // STEP 2 — Validate currentSkills (must be an array of non-empty strings; [] is allowed)
  if (
    !Array.isArray(currentSkills) ||
    !currentSkills.every((skill) => isNonEmptyString(skill))
  ) {
    return res.status(400).json({
      error: "'currentSkills' must be an array of non-empty strings (empty array [] is allowed)",
    });
  }

  // STEP 3 — Validate optional bonus field weeksAvailable
  if (
    !Number.isInteger(weeksAvailable) ||
    weeksAvailable < 1 ||
    weeksAvailable > 24
  ) {
    return res.status(400).json({
      error: "'weeksAvailable' must be an integer between 1 and 24",
    });
  }

  try {
    const userPrompt = buildCareerPrompt({
      targetRole,
      currentSkills: currentSkills.map((s) => s.trim()),
      experienceLevel,
      location,
      weeksAvailable,
    });

    // STEP 4 — Invoke the LangChain agent
    const result = await careerAgent.invoke({
      messages: [{ role: "user", content: userPrompt }],
    });

    // Log tool execution trace in terminal for verification & submission screenshots
    logAgentExecution(result.messages);

    // STEP 5 — Extract ONLY the final AI message text
    const lastMessage = result.messages?.at(-1);
    const answer = extractMessageText(lastMessage);

    if (!answer) {
      console.error("Agent returned an empty final response");
      return res.status(502).json({
        error: "AI service returned an empty response",
      });
    }

    // STEP 6 — Return clean JSON contract (no raw tool messages)
    return res.status(200).json({ response: answer });
  } catch (error) {
    console.error("Career agent failed:", error.message);
    return res.status(502).json({
      error: "AI research service failed",
    });
  }
});

const PORT = process.env.PORT || 8084;
app.listen(PORT, () => {
  console.log(`Career Research Assistant running on port ${PORT}`);
});