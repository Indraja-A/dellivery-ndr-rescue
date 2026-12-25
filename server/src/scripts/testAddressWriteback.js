
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Shipment from "../models/Shipment.js";
import {
  correctShipmentAddress,
} from "../services/tms/tmsWriteback.service.js";

async function testAddressWriteback() {
  const awb = "DLVS20885094";

  try {
    await connectDB();

    const shipment = await Shipment.findOne({ awb });

    if (!shipment) {
      throw new Error("Shipment not found in MongoDB");
    }

    const result = await correctShipmentAddress(awb, {
      line1: "Flat 302, Shanti Apartments, Sector 21",
      landmark: "Near SBI ATM",
      city: "Mumbai",
      pincode: "400013",
    });

    console.log("\nTMS ADDRESS UPDATE RESULT:");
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
      "ADDRESS WRITE-BACK TEST FAILED:",
      error.response?.data || error.message
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testAddressWriteback();
