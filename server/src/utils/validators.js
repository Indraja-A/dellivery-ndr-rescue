
export function isValidAwb(awb) {
  return typeof awb === "string" &&
    /^[A-Za-z0-9]{8,20}$/.test(awb.trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidPincode(pincode) {
  return /^[1-9][0-9]{5}$/.test(String(pincode || ""));
}

export function isValidDeliverySlot(slot) {
  return ["morning", "afternoon", "evening"].includes(
    String(slot || "").toLowerCase()
  );
}

export function isValidLanguage(language) {
  return ["en", "hi", "hinglish", "ta"].includes(
    String(language || "").toLowerCase()
  );
}

export function isValidNdrReason(reason) {
  return [
    "CUSTOMER_NOT_REACHABLE",
    "ADDRESS_ISSUE",
    "FUTURE_DELIVERY_REQUESTED",
    "CUSTOMER_REFUSED",
    "COD_NOT_READY",
  ].includes(String(reason || "").toUpperCase());
}

export function isValidDeliveryDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
}

export function validateAddress(address = {}) {
  const errors = [];

  if (!address.line1?.trim()) errors.push("Address line is required");
  if (!address.landmark?.trim()) errors.push("Landmark is required");
  if (!address.city?.trim()) errors.push("City is required");
  if (!isValidPincode(address.pincode)) {
    errors.push("Valid 6-digit pincode is required");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
