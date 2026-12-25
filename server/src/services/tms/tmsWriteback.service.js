
import { createHash } from "node:crypto";
import { createTmsClient } from "./tmsClient.js";
import { recordShipmentAction } from "./shipmentWriteback.service.js";

function getTms(apiKey) {
  return createTmsClient(apiKey);
}

function makeIdempotencyKey(awb, action, payload = {}) {
  const hash = createHash("sha256")
    .update(JSON.stringify({ awb, action, payload }))
    .digest("hex");

  return `ndr-${action}-${hash}`;
}

function getIndiaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function validateDeliveryDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
    throw new Error("Date must use YYYY-MM-DD format");
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error("Invalid delivery date");
  }

  const today = getIndiaToday();
  const lastAllowedDate = addDays(today, 3);

  if (date < today || date > lastAllowedDate) {
    throw new Error("Delivery date must be within the next 3 days");
  }

  if (parsed.getUTCDay() === 0) {
    throw new Error("Sunday delivery is not allowed");
  }
}

export async function rescheduleShipment(awb, details, apiKey) {
  const { date, slot, note = "Customer requested rescheduling" } = details;

  validateDeliveryDate(date);

  if (!["morning", "afternoon", "evening"].includes(slot)) {
    throw new Error("Invalid delivery slot");
  }

  const payload = { date, slot, note };
  const key = makeIdempotencyKey(awb, "reattempt", payload);
  const tms = getTms(apiKey);

  const result = await tms.reattempt(awb, payload, key);

  await recordShipmentAction({
    awb,
    event: "REATTEMPT_SCHEDULED",
    description: `${date} ${slot}: ${note}`,
    outcome: "reattempt_scheduled",
    status: "contacted",
    details: payload,
    idempotencyKey: key,
  });

  return result;
}

export async function correctShipmentAddress(awb, address, apiKey) {
  const { line1, landmark, city, pincode } = address;

  if (!line1 || !landmark || !city || !/^\d{6}$/.test(pincode || "")) {
    throw new Error("Complete address and valid 6-digit pincode are required");
  }

  const tms = getTms(apiKey);
  const serviceability = await tms.checkPincode(pincode);

  if (!serviceability.valid || !serviceability.serviceable) {
    throw new Error("This pincode is not serviceable");
  }

  const payload = { line1, landmark, city, pincode };
  const key = makeIdempotencyKey(awb, "address", payload);

  const result = await tms.updateAddress(awb, payload, key);

  await recordShipmentAction({
    awb,
    event: "ADDRESS_UPDATED",
    description: "Customer delivery address updated",
    outcome: "address_updated",
    details: payload,
    idempotencyKey: key,
  });

  return result;
}

export async function switchShipmentToPrepaid(awb, apiKey) {
  const payload = { mode: "prepaid" };
  const key = makeIdempotencyKey(awb, "payment-mode", payload);
  const tms = getTms(apiKey);

  const result = await tms.switchToPrepaid(awb, key);

  await recordShipmentAction({
    awb,
    event: "PAYMENT_LINK_SENT",
    description: "Customer requested conversion to prepaid",
    outcome: "prepaid_pending",
    details: {
      paymentMode: result.payment_mode,
      paymentLink: result.payment_link,
    },
    idempotencyKey: key,
  });

  return result;
}

export async function markShipmentRto(awb, reason, apiKey) {
  if (!reason?.trim()) {
    throw new Error("RTO reason is required");
  }

  const payload = { reason: reason.trim() };
  const key = makeIdempotencyKey(awb, "rto", payload);
  const tms = getTms(apiKey);

  const result = await tms.markRto(awb, payload.reason, key);

  await recordShipmentAction({
    awb,
    event: "RTO_CONFIRMED",
    description: payload.reason,
    outcome: "rto_confirmed",
    status: "rto",
    details: payload,
    idempotencyKey: key,
  });

  return result;
}

export async function optOutShipment(awb, apiKey) {
  const key = makeIdempotencyKey(awb, "opt-out");
  const tms = getTms(apiKey);

  const result = await tms.optOut(awb, key);

  if (!result.opted_out) {
    throw new Error("TMS did not confirm customer opt-out");
  }

  await recordShipmentAction({
    awb,
    event: "CUSTOMER_OPTED_OUT",
    description: "Customer requested STOP. Further messages are prohibited.",
    outcome: "opted_out",
    status: "opted_out",
    idempotencyKey: key,
  });

  return result;
}

export async function checkPincodeServiceability(pincode, apiKey) {
  if (!/^\d{6}$/.test(pincode || "")) {
    throw new Error("Enter a valid 6-digit pincode");
  }

  const tms = getTms(apiKey);
  const result = await tms.checkPincode(pincode);

  return {
    ...result,
    serviceable: Boolean(result.valid && result.serviceable),
  };
}
