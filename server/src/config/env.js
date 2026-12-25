
import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  TMS_BASE_URL: process.env.TMS_BASE_URL,
  TMS_API_KEY: process.env.TMS_API_KEY,
  TMS_TENANT_ID: process.env.TMS_TENANT_ID,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  ENABLE_EVAL_ENDPOINTS:
    process.env.ENABLE_EVAL_ENDPOINTS === "true",

  REMINDER_AFTER_MINUTES:
    Number(process.env.REMINDER_AFTER_MINUTES) || 30,

  ESCALATE_AFTER_MINUTES:
    Number(process.env.ESCALATE_AFTER_MINUTES) || 30,
};

if (!env.TMS_BASE_URL) {
  throw new Error("TMS_BASE_URL is missing from server/.env");
}
