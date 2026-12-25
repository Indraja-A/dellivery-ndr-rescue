
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Shipment from "../models/Shipment.js";
import {
  switchShipmentToPrepaid,
} from "../services/tms/tmsWriteback.service.js";

async function testPrepaidWriteback() {
  const awb = "DLVS20885094";

  try {
    await connectDB();

    const shipment = await Shipment.findOne({ awb });

    if (!shipment) {
      throw new Error("Shipment not found in MongoDB");
    }

    const result = await switchShipmentToPrepaid(awb);

    console.log("\nTMS PREPAID RESULT:");
    console.dir(result, { depth: null });

    const updated = await Shipment.findOne({ awb });

    console.log("\nMONGODB RESULT:");
    console.log("AWB:", updated.awb);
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
      "PREPAID WRITE-BACK TEST FAILED:",
      error.response?.data || error.message
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testPrepaidWriteback();
