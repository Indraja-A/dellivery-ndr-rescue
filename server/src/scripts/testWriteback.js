
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Shipment from "../models/Shipment.js";
import { rescheduleShipment } from "../services/tms/tmsWriteback.service.js";

async function testWriteback() {
  const awb = "DLVS20885094";

  try {
    await connectDB();

    const shipment = await Shipment.findOne({ awb });

    if (!shipment) {
      throw new Error(`Shipment ${awb} not found in MongoDB`);
    }

    console.log("Shipment found:", shipment.awb);

    // December 26, 2026 is Saturday.
    const result = await rescheduleShipment(awb, {
      date: "2026-12-26",
      slot: "afternoon",
      note: "Integration test - customer requested rescheduling",
    });

    console.log("\nTMS RESCHEDULE RESULT:");
    console.dir(result, { depth: null });

    const updatedShipment = await Shipment.findOne({ awb });

    console.log("\nMONGODB WRITE-BACK RESULT:");
    console.log("AWB:", updatedShipment.awb);
    console.log("Status:", updatedShipment.status);
    console.log("Outcome:", updatedShipment.outcome);
    console.log("Timeline:");

    console.table(
      updatedShipment.timeline.map((item) => ({
        event: item.event,
        description: item.description,
        idempotencyKey: item.idempotencyKey,
        timestamp: item.timestamp,
      }))
    );

  } catch (error) {
    console.error("\nWRITE-BACK TEST FAILED:");
    console.error(error.response?.data || error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testWriteback();
