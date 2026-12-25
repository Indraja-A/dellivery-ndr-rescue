
import {
  checkPincodeServiceability,
  correctShipmentAddress,
} from "../services/tms/tmsWriteback.service.js";

import { createTmsClient } from "../services/tms/tmsClient.js";

async function testAddressUpdate() {
  const awb = "DLVSD044B83D";

  try {
    const address = {
      line1: "Flat 302, Shanti Apartments, Sector 21",
      landmark: "Near SBI ATM",
      city: "Mumbai",
      pincode: "400013",
    };

    console.log("Step 1: Checking pincode...");

    const serviceability = await checkPincodeServiceability(
      address.pincode
    );

    console.log("Pincode result:");
    console.dir(serviceability, { depth: null });

    if (!serviceability.serviceable) {
      throw new Error("Pincode is not serviceable. Address update stopped.");
    }

    console.log("\nStep 2: Updating shipment address...");

    const result = await correctShipmentAddress(awb, address);

    console.log("\nADDRESS UPDATE RESPONSE:");
    console.dir(result, { depth: null });

    console.log("\nStep 3: Verifying updated shipment...");

    const tms = createTmsClient();
    const shipment = await tms.getShipment(awb);

    console.dir(shipment, { depth: null });

  } catch (error) {
    console.error(
      "Address update failed:",
      error.response?.data || error.message
    );
  }
}

testAddressUpdate();
