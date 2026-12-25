
import Shipment from "../../models/Shipment.js";

const ALLOWED_STATUSES = [
  "open",
  "contacted",
  "resolved",
  "escalated",
  "rto",
  "opted_out",
];

export async function recordShipmentAction({
  awb,
  event,
  description,
  outcome,
  status,
  details = {},
  idempotencyKey,
}) {
  if (!awb || !event || !description || !idempotencyKey) {
    throw new Error(
      "AWB, event, description and idempotency key are required"
    );
  }

  if (status && !ALLOWED_STATUSES.includes(status)) {
    throw new Error("Invalid shipment status");
  }

  const shipment = await Shipment.findOne({ awb });

  if (!shipment) {
    throw new Error(`Shipment not found: ${awb}`);
  }

  if (["rto", "opted_out"].includes(shipment.status)) {
    throw new Error(
      `Cannot update shipment after terminal status: ${shipment.status}`
    );
  }

  // Avoid duplicate timeline entries.
  const existingEvent = shipment.timeline.some(
    (item) => item.idempotencyKey === idempotencyKey
  );

  if (existingEvent) {
    return {
      success: true,
      duplicate: true,
      shipment,
    };
  }

  const now = new Date();

  const setFields = {};

  if (outcome) setFields.outcome = outcome;
  if (status) setFields.status = status;

  if (Object.keys(details).length > 0) {
    setFields.outcomeDetails = details;
  }

  if (event === "CUSTOMER_CONTACTED") {
    setFields.lastContactedAt = now;
  }

  if (status === "resolved") {
    setFields.resolvedAt = now;
  }

  const updatedShipment = await Shipment.findOneAndUpdate(
    {
      awb,
      status: { $nin: ["rto", "opted_out"] },
      "timeline.idempotencyKey": { $ne: idempotencyKey },
    },
    {
      $push: {
        timeline: {
          event,
          description,
          idempotencyKey,
          timestamp: now,
        },
      },
      ...(Object.keys(setFields).length > 0
        ? { $set: setFields }
        : {}),
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!updatedShipment) {
    throw new Error(
      "Shipment update blocked, duplicated, or shipment not found"
    );
  }

  return {
    success: true,
    duplicate: false,
    shipment: updatedShipment,
  };
}
