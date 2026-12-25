
import { createTmsClient } from "../services/tms/tmsClient.js";

async function inspectTestShipment() {
  try {
    const tms = createTmsClient();

    const shipment = await tms.getShipment("DLVSD044B83D");

    console.log("\nTEST SHIPMENT RETRIEVED SUCCESSFULLY!");
    console.dir(shipment, { depth: null });
  } catch (error) {
    console.error(
      "Shipment retrieval failed:",
      error.response?.data || error.message
    );
  }
}

inspectTestShipment();
