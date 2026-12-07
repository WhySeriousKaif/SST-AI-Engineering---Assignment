import express from "express";
import { shoppingAgent } from "./shoppingAgent.js";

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
  const calledTools = [];
  for (const msg of messages) {
    if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
      for (const tc of msg.tool_calls) {
        calledTools.push({ name: tc.name, args: tc.args });
      }
    }
  }
  if (calledTools.length === 0) {
    console.log("Tools called: NONE (direct LLM response)");
  } else {
    console.log("Tools called:", JSON.stringify(calledTools));
  }
}

app.post("/shopping/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "A non-empty prompt string is required",
    });
  }

  try {
    const result = await shoppingAgent.invoke({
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
    console.error("Shopping agent failed:", error.message);
    return res.status(502).json({
      error: "AI shopping service failed",
    });
  }
});

const PORT = process.env.PORT || 8087;
app.listen(PORT, () => {
  console.log(`Shopping Advisor Agent running on port ${PORT}`);
});
