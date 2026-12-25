
import { connectDB } from "../config/db.js";
import { syncNdrEvents } from "../services/tms/tmsNdr.service.js";

async function testNdrSync() {
  try {
    await connectDB();

    const result = await syncNdrEvents({ status: "open" });

    console.log("\nNDR DATABASE SYNC TEST RESULT");
    console.table(result);

    process.exitCode = 0;
  } catch (error) {
    console.error("NDR sync test failed:", error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  }
}

testNdrSync();
