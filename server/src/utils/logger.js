
import { maskSensitiveData, maskSensitiveText } from "./piiMask.js";

const isProduction = process.env.NODE_ENV === "production";

function write(level, message, metadata = {}) {
  const safeMetadata = maskSensitiveData(metadata);
  const safeMessage = maskSensitiveText(message);

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message: safeMessage,
    ...(Object.keys(safeMetadata).length
      ? { metadata: safeMetadata }
      : {}),
  };

  const output = JSON.stringify(entry);

  if (level === "error") {
    console.error(output);
  } else if (level === "warn") {
    console.warn(output);
  } else if (!isProduction || level === "info") {
    console.log(output);
  }
}

export const logger = {
  info: (message, metadata) => write("info", message, metadata),
  warn: (message, metadata) => write("warn", message, metadata),
  error: (message, metadata) => write("error", message, metadata),
  debug: (message, metadata) => {
    if (!isProduction) write("debug", message, metadata);
  },
};

export default logger;
