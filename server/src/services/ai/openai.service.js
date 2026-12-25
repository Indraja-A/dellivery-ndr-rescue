
import { getOpenAIClient, OPENAI_MODEL } from "../../config/openai.js";
import { maskSensitiveText } from "../../utils/piiMask.js";

export async function generateAIResponse({
  systemPrompt,
  messages = [],
  temperature = 0.4,
  maxTokens = 250,
} = {}) {
  if (!systemPrompt) {
    throw new Error("AI system prompt is required");
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("At least one conversation message is required");
  }

  // This is a basic safety layer for phone numbers and pincodes.
  // The conversation pipeline must additionally remove names and
  // free-text addresses before calling this service.
  const safeMessages = messages.map((message) => {
    if (!["user", "assistant"].includes(message.role)) {
      throw new Error("Invalid AI conversation message role");
    }

    return {
      role: message.role,
      content: maskSensitiveText(String(message.content || "")),
    };
  });

  const client = getOpenAIClient();

  const response = await client.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      ...safeMessages,
    ],
    temperature,
    max_tokens: maxTokens,
  });

  const reply = response.choices?.[0]?.message?.content?.trim();

  if (!reply) {
    throw new Error("AI returned an empty response");
  }

  return {
    success: true,
    reply,
    model: OPENAI_MODEL,
    usage: response.usage || null,
  };
}
