
import { createTmsClient } from "./tmsClient.js";
import Shipment from "../../models/Shipment.js";

function normalizePaymentMode(mode) {
  return String(mode || "COD").toUpperCase() === "PREPAID"
    ? "PREPAID"
    : "COD";
}

export function mapNdrEvent(event) {
  return {
    ndrId: event.ndr_id,
    awb: event.awb,
    brand: event.brand || "Unknown",
    reasonCode: event.reason_code || "UNKNOWN",
    courierRemark: event.courier_remark || "",
    attemptNo: event.attempt_no || 1,
    attemptedAt: event.attempted_at
      ? new Date(event.attempted_at)
      : undefined,

    paymentMode: normalizePaymentMode(event.payment_mode),
    codAmount: event.cod_amount ?? 0,

    customer: {
      name: event.customer?.name || "",
      phone: event.customer?.phone || "",
      preferredLanguage:
        event.customer?.preferred_language || null,
    },

    address: {
      line1: event.address?.line1 || "",
      city: event.address?.city || "",
      pincode: event.address?.pincode || "",
      landmark: event.address?.landmark || "",
    },

    items: (event.items || []).map((item) => ({
      sku: item.sku || "",
      name: item.name || "",
      qty: item.qty || 1,
    })),
  };
}

function extractEvents(data) {
  if (Array.isArray(data)) return data;

  return (
    data?.events ||
    data?.ndr_events ||
    data?.data ||
    []
  );
}

async function saveNdrEvents(events) {
  const uniqueEvents = new Map();

  for (const event of events) {
    if (event.ndr_id && event.awb) {
      uniqueEvents.set(event.ndr_id, event);
    }
  }

  const operations = [];

  for (const event of uniqueEvents.values()) {
    const shipment = mapNdrEvent(event);

    operations.push({
      updateOne: {
        filter: { ndrId: shipment.ndrId },
        update: {
          $set: shipment,
          $setOnInsert: {
            status: "open",
            timeline: [{
              event: "ndr_received",
              description: "NDR event received from TMS",
              timestamp: new Date(),
            }],
          },
        },
        upsert: true,
      },
    });
  }

  if (operations.length === 0) {
    return {
      processed: 0,
      inserted: 0,
      modified: 0,
    };
  }

  const result = await Shipment.bulkWrite(operations, {
    ordered: false,
  });

  return {
    processed: operations.length,
    inserted: result.upsertedCount,
    modified: result.modifiedCount,
  };
}

// Evaluation-specific: fetch only the requested AWB using its supplied key.
export async function syncNdrForAwb(awb, apiKey) {
  if (!awb || !apiKey) {
    throw new Error("AWB and TMS API key are required");
  }

  const normalizedAwb = String(awb).trim();
  const tms = createTmsClient(apiKey);

  const data = await tms.getNdrPage({
    status: "open",
    page: 1,
    perPage: 50,
    awb: normalizedAwb,
  });

  const events = extractEvents(data).filter(
    (event) => String(event.awb) === normalizedAwb
  );

  if (events.length === 0) {
    throw new Error("No open NDR event found for the requested AWB");
  }

  await saveNdrEvents(events);

  const shipment = await Shipment.findOne({
    awb: normalizedAwb,
  });

  if (!shipment) {
    throw new Error("Shipment could not be saved from TMS");
  }

  return shipment;
}

export async function syncNdrEvents({
  status = "open",
  apiKey,
} = {}) {
  const tms = createTmsClient(apiKey);

  console.log("Starting TMS NDR synchronization...");

  const events = await tms.getAllNdr({ status });
  const summary = await saveNdrEvents(events);

  const result = {
    success: true,
    fetched: events.length,
    ...summary,
    skipped: events.length - summary.processed,
  };

  console.log("TMS NDR synchronization completed:", result);

  return result;
}
