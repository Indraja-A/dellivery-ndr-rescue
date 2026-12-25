
import {
  markShipmentRto,
} from "../services/tms/tmsWriteback.service.js";

import { createTmsClient } from "../services/tms/tmsClient.js";

async function testRto() {
  const awb = "DLVSD044B83D";

  try {
    console.log("Marking shipment as RTO...");

    const result = await markShipmentRto(
      awb,
      "Customer explicitly refused delivery"
    );

    console.log("\nRTO WRITE-BACK RESPONSE:");
    console.dir(result, { depth: null });

    console.log("\nVerifying shipment...");

    const tms = createTmsClient();
    const shipment = await tms.getShipment(awb);

    console.dir(shipment, { depth: null });

  } catch (error) {
    console.error(
      "RTO test failed:",
      error.response?.data || error.message
    );
  }
}

testRto();
