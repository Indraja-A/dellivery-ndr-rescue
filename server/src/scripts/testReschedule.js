
import {
  rescheduleShipment,
} from "../services/tms/tmsWriteback.service.js";

import {
  createTmsClient,
} from "../services/tms/tmsClient.js";

async function testReschedule() {
  const awb = "DLVSD044B83D";

  try {
    console.log("Sending rescheduling request to TMS...");

    const result = await rescheduleShipment(awb, {
      date: "2026-12-26",
      slot: "afternoon",
      note: "Customer confirmed Saturday afternoon delivery",
    });

    console.log("\nRESCHEDULING WRITE-BACK RESPONSE:");
    console.dir(result, { depth: null });

    console.log("\nVerifying shipment in TMS...");

    const tms = createTmsClient();
    const shipment = await tms.getShipment(awb);

    console.log("\nUPDATED SHIPMENT:");
    console.dir(shipment, { depth: null });

  } catch (error) {
    console.error(
      "Rescheduling test failed:",
      error.response?.data || error.message
    );
  }
}

testReschedule();
