
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Shipment from "../models/Shipment.js";

async function verifyShipments() {
  try {
    await connectDB();

    const total = await Shipment.countDocuments();

    const reasonCounts = await Shipment.aggregate([
      {
        $group: {
          _id: "$reasonCode",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const statusCounts = await Shipment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    console.log("\nSHIPMENT DATABASE VERIFICATION");
    console.log("Total shipments stored:", total);

    console.log("\nShipments by failure reason:");
    console.table(reasonCounts);

    console.log("\nShipments by status:");
    console.table(statusCounts);

    console.log(
      "\nVerification:",
      total === 2000 ? "SUCCESS" : "CHECK REQUIRED"
    );
  } catch (error) {
    console.error("Verification failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

verifyShipments();
