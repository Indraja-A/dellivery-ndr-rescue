import { recordShipmentAction } from "./tms/shipmentWriteback.service.js";

const OUTCOME_CONFIG = {
  reattempt_scheduled: {
    event: "REATTEMPT_SCHEDULED",
    description: "A new delivery attempt was scheduled",
  },
  address_updated: {
    event: "ADDRESS_UPDATED",
    description: "Customer delivery address was updated",
  },
  prepaid_pending: {
    event: "PAYMENT_LINK_SENT",
    description: "Order switched to prepaid",
  },
  customer_refused: {
    event: "CUSTOMER_REFUSED",
    description: "Customer refused the delivery",
    status: "rto",
  },
  rto_confirmed: {
    event: "RTO_CONFIRMED",
    description: "Shipment marked for return to origin",
    status: "rto",
  },
  opted_out: {
    event: "CUSTOMER_OPTED_OUT",
    description: "Customer opted out of further messages",
    status: "opted_out",
  },
};

export async function saveOutcome(awb, outcome, details = {}) {
  const config = OUTCOME_CONFIG[outcome];

  if (!config) {
    throw new Error(`Unsupported shipment outcome: ${outcome}`);
  }

  // This function records a local timeline event.
  // TMS write-back actions should still use tmsWriteback.service.js.
  const { createHash } = await import("node:crypto");

  const idempotencyKey = `outcome-${createHash("sha256")
    .update(JSON.stringify({ awb, outcome, details }))
    .digest("hex")}`;

  return recordShipmentAction({
    awb,
    event: config.event,
    description: config.description,
    outcome,
    status: config.status,
    details,
    idempotencyKey,
  });
}

export function getSupportedOutcomes() {
  return Object.keys(OUTCOME_CONFIG);
}