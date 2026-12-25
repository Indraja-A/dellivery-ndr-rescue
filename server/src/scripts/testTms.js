
import { createTmsClient } from "../services/tms/tmsClient.js";

async function testTms() {
  try {
    console.log("Fetching all NDR events...");

    const tms = createTmsClient();
    const events = await tms.getAllNdr({ status: "open" });

    const reasonCounts = {};

    for (const event of events) {
      const reason = event.reason_code || "UNKNOWN";
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
    }

    console.log("\nTMS pagination test successful!");
    console.log("Total events retrieved:", events.length);
    console.log("Failure reason counts:");

    console.table(reasonCounts);

    const awbs = events.map((event) => event.awb);
    console.log(
      "Duplicate AWBs:",
      awbs.length - new Set(awbs).size
    );
  } catch (error) {
    console.error("TMS test failed:", error.message);
    console.error("HTTP status:", error.response?.status);
  }
}

testTms();
