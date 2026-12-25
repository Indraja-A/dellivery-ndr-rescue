
import { createHash } from "node:crypto";

export function generateIdempotencyKey(
  awb,
  action,
  payload = {}
) {
  if (!awb || !action) {
    throw new Error("AWB and action are required");
  }

  const normalizedPayload = JSON.stringify(
    payload,
    Object.keys(payload).sort()
  );

  const hash = createHash("sha256")
    .update(JSON.stringify({
      awb: String(awb).trim().toUpperCase(),
      action: String(action).trim().toLowerCase(),
      payload: normalizedPayload,
    }))
    .digest("hex");

  return `ndr-${String(action).toLowerCase()}-${hash}`;
}

export function generateConversationId() {
  return `CONV-${cryptoRandomId()}`;
}

function cryptoRandomId() {
  return createHash("sha256")
    .update(`${Date.now()}-${Math.random()}`)
    .digest("hex")
    .slice(0, 16);
}
