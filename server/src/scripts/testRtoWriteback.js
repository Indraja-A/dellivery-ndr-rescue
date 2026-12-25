
import { connectDB } from "../config/db.js";
import mongoose from "mongoose";
import Shipment from "../models/Shipment.js";
import { markShipmentRto } from "../services/tms/tmsWriteback.service.js";

async function testRtoWriteback() {
  try {
    await connectDB();

    const awb = "DLVSB16CBD0B";

    const shipment = await Shipment.findOne({ awb });

    if (!shipment) {
      throw new Error("Test shipment not found in MongoDB");
    }

    console.log("Shipment found:", shipment.awb);
    console.log("Current status:", shipment.status);

    const result = await markShipmentRto(
      awb,
      "Integration test: customer confirmed cancellation"
    );

    console.log("\nTMS RTO RESULT:");
    console.log(result);

    const updated = await Shipment.findOne({ awb });

    console.log("\nMONGODB WRITE-BACK RESULT:");
    console.log("AWB:", updated.awb);
    console.log("Status:", updated.status);
    console.log("Outcome:", updated.outcome);
    console.log("Timeline:");

    console.table(
      updated.timeline.map((item) => ({
        event: item.event,
        description: item.description,
        idempotencyKey: item.idempotencyKey,
      }))
    );
  } catch (error) {
    console.error("RTO integration test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testRtoWriteback();
