
import {
  switchShipmentToPrepaid,
} from "../services/tms/tmsWriteback.service.js";

import { createTmsClient } from "../services/tms/tmsClient.js";

async function testPrepaid() {
  const awb = "DLVSD044B83D";

  try {
    console.log("Switching shipment from COD to prepaid...");

    const result = await switchShipmentToPrepaid(awb);

    console.log("\nPREPAID WRITE-BACK RESPONSE:");
    console.dir(result, { depth: null });

    console.log("\nVerifying shipment...");

    const tms = createTmsClient();
    const shipment = await tms.getShipment(awb);

    console.dir(shipment, { depth: null });

  } catch (error) {
    console.error(
      "Prepaid conversion failed:",
      error.response?.data || error.message
    );
  }
}

testPrepaid();
