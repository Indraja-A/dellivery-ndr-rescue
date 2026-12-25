
import {
  checkPincodeServiceability,
} from "../services/tms/tmsWriteback.service.js";

async function testPincode() {
  try {
    const result = await checkPincodeServiceability("400013");

    console.log("\nPINCODE SERVICEABILITY RESULT:");
    console.dir(result, { depth: null });
  } catch (error) {
    console.error(
      "Pincode test failed:",
      error.response?.data || error.message
    );
  }
}

testPincode();
