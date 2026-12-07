import express from "express";
import { helpdeskAgent } from "./helpdeskAgent.js";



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
      console.log("Agent requested tool:", JSON.stringify(msg.tool_calls));
    }
  }
}

app.post("/helpdesk/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  // Validate before invoking the agent
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "A non-empty prompt string is required",
    });
  }

  try {
    const result = await helpdeskAgent.invoke({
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
    console.error("Helpdesk agent failed:", error.message);
    return res.status(502).json({
      error: "AI helpdesk service failed",
    });
  }
});

const PORT = process.env.PORT || 8085;
app.listen(PORT, () => {
  console.log(`University Helpdesk Agent running on port ${PORT}`);
});