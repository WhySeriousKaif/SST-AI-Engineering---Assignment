import express from "express";
import { createExpenseAgent } from "./expenseAgent.js";

const app = express();
app.use(express.json());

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

function logAgentToolCalls(messages = []) {
  for (const msg of messages) {
    if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
      console.log("Agent requested tool(s):", JSON.stringify(msg.tool_calls));
    }
  }
}

app.post("/expenses/chat", async (req, res) => {
  const { prompt, allowWrite = false } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "A non-empty prompt string is required",
    });
  }

  if (typeof allowWrite !== "boolean") {
    return res.status(400).json({
      error: "'allowWrite' must be a boolean when provided",
    });
  }

  try {
    const agent = createExpenseAgent({ allowWrite });

    const result = await agent.invoke({
      messages: [{ role: "user", content: prompt.trim() }],
    });

    logAgentToolCalls(result.messages);

    const lastMessage = result.messages?.at(-1);
    const answer = extractMessageText(lastMessage);

    if (!answer) {
      console.error("Agent returned an empty response");
      return res.status(502).json({
        error: "AI service returned an empty response",
      });
    }

    return res.status(200).json({ response: answer });
  } catch (error) {
    console.error("Expense agent failed:", error.message);
    return res.status(502).json({
      error: "AI expense service failed",
    });
  }
});

const PORT = process.env.PORT || 8086;
app.listen(PORT, () => {
  console.log(`Smart Expense Assistant running on port ${PORT}`);
});