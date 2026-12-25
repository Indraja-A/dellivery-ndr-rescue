
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Shipment from "../models/Shipment.js";
import { optOutShipment } from "../services/tms/tmsWriteback.service.js";
import { createTmsClient } from "../services/tms/tmsClient.js";

async function testOptOut() {
  const awb = "DLVS58071CCA";

  try {
    await connectDB();

    const before = await Shipment.findOne({ awb });

    if (!before) {
      throw new Error(`Shipment not found in MongoDB: ${awb}`);
    }

    console.log("Shipment found:", awb);
    console.log("Current MongoDB status:", before.status);

    console.log("\nSending STOP opt-out request...");

    const result = await optOutShipment(awb);

    console.log("\nOPT-OUT WRITE-BACK RESULT:");
    console.dir(result, { depth: null });

    const tms = createTmsClient();
    const tmsShipment = await tms.getShipment(awb);

    console.log("\nTMS VERIFICATION:");
    console.dir(tmsShipment, { depth: null });

    const updated = await Shipment.findOne({ awb });

    console.log("\nMONGODB VERIFICATION:");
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
    console.error(
      "\nOpt-out test failed:",
      error.response?.data || error.message
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testOptOut();
