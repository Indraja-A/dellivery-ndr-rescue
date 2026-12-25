
import {
  isValidDeliveryDate,
  isValidDeliverySlot,
  isValidPincode,
} from "../utils/validators.js";

import { classifyIntent } from "./conversationRules.js";

function getIndiaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDaysSkippingSunday(baseDate, offset) {
  const date = new Date(`${baseDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  if (date.getUTCDay() === 0) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toISOString().slice(0, 10);
}

function extractNaturalDate(input) {
  const explicit = input.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (explicit) return explicit[0];

  const today = getIndiaToday();
  const lower = input.toLowerCase();

  if (
    /\bday after tomorrow\b|\bparso\b|\bparson\b/i.test(lower) ||
    /परसों|நாளை மறுநாள்/.test(input)
  ) {
    return addDaysSkippingSunday(today, 2);
  }

  if (
    /\btomorrow\b|\bkal\b/i.test(lower) ||
    /कल|நாளை/.test(input)
  ) {
    return addDaysSkippingSunday(today, 1);
  }

  if (
    /\btoday\b|\baaj\b/i.test(lower) ||
    /आज|இன்று/.test(input)
  ) {
    return addDaysSkippingSunday(today, 0);
  }

  return null;
}

function extractNaturalAddress(input, defaultCity = "") {
  const parts = input.split("|").map((part) => part.trim());
  if (parts.length === 4) {
    const [line1, landmark, city, pincode] = parts;
    const validPincode = isValidPincode(pincode);
    return {
      complete: Boolean(line1 && landmark && city && validPincode),
      details: { line1, landmark, city, pincode },
    };
  }

  const pincodeMatch = input.match(/\b([1-9]\d{5})\b/);
  const pincode = pincodeMatch?.[1] || "";

  let cleaned = input
    .replace(/(?:the\s+)?address\s+is\s+wrong\.?/gi, "")
    .replace(/address\s+galat\s+hai\.?/gi, "")
    .replace(/my\s+new\s+address\s+is\.?/gi, "")
    .replace(/pincode\s*[:-]?\s*[1-9]\d{5}/gi, "")
    .replace(/pin\s*code\s*[:-]?\s*[1-9]\d{5}/gi, "")
    .replace(/\b[1-9]\d{5}\b/g, "")
    .trim();

  let landmark = "";
  const landmarkPatterns = [
    /(?:near|opp(?:osite)?|behind|beside|next\s+to)\s+([^,.;]+)/i,
    /([^,.;]+?)\s+(?:ke\s+paas|ke\s+samne|ke\s+peeche|के\s+पास|அருகில்)/i,
  ];

  for (const pattern of landmarkPatterns) {
    const match = cleaned.match(pattern);
    if (match?.[1]) {
      landmark = match[1].trim();
      cleaned = cleaned.replace(match[0], "").trim();
      break;
    }
  }

  const segments = cleaned
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const line1 = segments.join(", ").replace(/^[,\s-]+|[,\s-]+$/g, "");
  const city = defaultCity || "Bengaluru";

  if (!landmark && segments.length >= 2) {
    landmark = segments[segments.length - 1];
  }

  const complete = Boolean(line1 && landmark && isValidPincode(pincode));

  return {
    complete,
    details: {
      line1,
      landmark,
      city,
      pincode,
    },
  };
}

export function extractOutcome(
  text = "",
  reasonCode = "",
  pendingIntent = null,
  defaultCity = ""
) {
  const input = String(text).trim();

  const allowedPendingIntents = ["reschedule", "address"];

  const classifiedIntent = classifyIntent(input);

  const normalizedReasonCode = String(reasonCode)
    .trim()
    .toUpperCase();

  const isAddressReason = [
    "ADDRESS_ISSUE",
    "WRONG_ADDRESS",
    "INCOMPLETE_ADDRESS",
  ].includes(normalizedReasonCode);

  const hasStructuredAddress =
    input.split("|").length === 4 ||
    (/\b[1-9]\d{5}\b/.test(input) && input.length > 12);

  let intent;

  if (allowedPendingIntents.includes(pendingIntent)) {
    intent = pendingIntent;
  } else if (
    classifiedIntent === "other" &&
    isAddressReason &&
    hasStructuredAddress
  ) {
    intent = "address";
  } else {
    intent = classifiedIntent;
  }

  if (intent === "reschedule") {
    let slot = null;

    if (/\bmorning\b|காலை|सुबह|subah/i.test(input)) {
      slot = "morning";
    } else if (/\bafternoon\b|மதியம்|दोपहर|dopahar/i.test(input)) {
      slot = "afternoon";
    } else if (/\bevening\b|மாலை|शाम|shaam/i.test(input)) {
      slot = "evening";
    }

    const date = extractNaturalDate(input);

    const validDate = Boolean(
      date && isValidDeliveryDate(date)
    );

    const validSlot = Boolean(
      slot && isValidDeliverySlot(slot)
    );

    return {
      intent,
      complete: validDate && validSlot,
      details: { date, slot },
      missingFields: [
        ...(!validDate ? ["date"] : []),
        ...(!validSlot ? ["slot"] : []),
      ],
    };
  }

  if (intent === "address") {
    const parsed = extractNaturalAddress(input, defaultCity);

    return {
      intent,
      complete: parsed.complete,
      details: parsed.details,
      missingFields: parsed.complete
        ? []
        : ["address_details"],
    };
  }

  if (
    ["prepaid", "refusal", "never_ordered"].includes(intent)
  ) {
    return {
      intent,
      complete: true,
      details: {},
      missingFields: [],
    };
  }

  return {
    intent: intent || "other",
    complete: false,
    details: {},
    missingFields: [],
  };
}
