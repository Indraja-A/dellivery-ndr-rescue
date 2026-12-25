
const SENSITIVE_KEYS = new Set([
  "phone",
  "mobile",
  "phonenumber",
  "address",
  "line1",
  "landmark",
  "pincode",
  "postalcode",
]);

function maskPhone(value) {
  const digits = String(value).replace(/\D/g, "");

  if (digits.length < 7) return "***";

  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
}

function maskPincode(value) {
  const digits = String(value).replace(/\D/g, "");

  if (digits.length !== 6) return "***";

  return `${digits.slice(0, 2)}**${digits.slice(-2)}`;
}

export function maskSensitiveData(data) {
  if (Array.isArray(data)) {
    return data.map(maskSensitiveData);
  }

  if (data && typeof data === "object") {
    const masked = {};

    for (const [key, value] of Object.entries(data)) {
      const normalizedKey = key.toLowerCase().replace(/[_-]/g, "");

      if (value == null) {
        masked[key] = value;
      } else if (
        normalizedKey === "phone" ||
        normalizedKey === "mobile" ||
        normalizedKey === "phonenumber"
      ) {
        masked[key] = maskPhone(value);
      } else if (
        normalizedKey === "pincode" ||
        normalizedKey === "postalcode"
      ) {
        masked[key] = maskPincode(value);
      } else if (
        SENSITIVE_KEYS.has(normalizedKey)
      ) {
        masked[key] = "[REDACTED]";
      } else {
        masked[key] = maskSensitiveData(value);
      }
    }

    return masked;
  }

  return data;
}

export function maskSensitiveText(text) {
  return String(text)
    .replace(/\b\d{10}\b/g, (phone) => maskPhone(phone))
    .replace(/\b\d{6}\b/g, (pin) => maskPincode(pin));
}
