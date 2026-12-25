import { checkPincodeServiceability } from "./tms/tmsWriteback.service.js";
import { isValidPincode } from "../utils/validators.js";

export async function validatePincode(pincode) {
  if (!isValidPincode(pincode)) {
    return {
      valid: false,
      serviceable: false,
      message: "Please enter a valid 6-digit pincode",
    };
  }

  try {
    const result = await checkPincodeServiceability(pincode);

    return {
      valid: Boolean(result.valid),
      serviceable: Boolean(result.serviceable),
      message: result.serviceable
        ? "Delivery is available for this pincode"
        : "Delivery is not available for this pincode",
    };
  } catch {
    return {
      valid: false,
      serviceable: false,
      message: "Pincode verification is temporarily unavailable",
    };
  }
}