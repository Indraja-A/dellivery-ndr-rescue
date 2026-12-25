
import OpenAI from "openai";
import { env } from "./env.js";

let openaiClient = null;

export function getOpenAIClient() {
  if (!env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is missing. Add it to server/.env"
    );
  }

  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
    });
  }

  return openaiClient;
}

export const OPENAI_MODEL =
  env.OPENAI_MODEL || "gpt-4.1-mini";
