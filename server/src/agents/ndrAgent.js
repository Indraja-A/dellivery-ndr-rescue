
import Shipment from "../models/Shipment.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import BrandConfig from "../models/BrandConfig.js";

import {
  rescheduleShipment,
  correctShipmentAddress,
  switchShipmentToPrepaid,
  markShipmentRto,
  optOutShipment,
} from "../services/tms/tmsWriteback.service.js";

import { syncNdrForAwb } from "../services/tms/tmsNdr.service.js";

import {
  isValidDeliveryDate,
  isValidDeliverySlot,
} from "../utils/validators.js";

import {
  detectLanguage,
  normalizeLanguage,
} from "../services/ai/language.service.js";

import { buildSystemPrompt } from "../services/ai/promptBuilder.js";
import { generateAIResponse } from "../services/ai/openai.service.js";

import {
  isStopMessage,
  isAbusiveMessage,
  isConfirmationMessage,
  classifyIntent,
  getReply,
  getReasonGreeting,
  isTerminalConversation,
} from "./conversationRules.js";

import { extractOutcome } from "./outcomeExtractor.js";

async function saveMessage(
  conversation,
  sender,
  text,
  language,
  messageType = "text"
) {
  await Message.create({
    conversation: conversation._id,
    sender,
    text,
    language,
    messageType,
  });

  conversation.lastMessageAt = new Date();
  await conversation.save();
}

async function sendAgentReply(
  conversation,
  text,
  language,
  messageType = "text"
) {
  await saveMessage(conversation, "agent", text, language, messageType);
  return text;
}

async function getBrandSettings(brand) {
  const config = await BrandConfig.findOne({
    brandName: brand,
    isActive: true,
  }).lean();

  return config || {
    brandName: brand,
    displayName: brand,
    defaultLanguage: "en",
    supportedLanguages: ["en", "hi", "hinglish", "ta"],
    allowPrepaidSwitch: true,
    allowAddressUpdate: true,
    allowReschedule: true,
    reminderEnabled: true,
  };
}

function chooseLanguage(text, shipment, brandConfig) {
  const detected = detectLanguage(
    text,
    shipment.customer?.preferredLanguage ||
      brandConfig.defaultLanguage
  );

  const supported =
    brandConfig.supportedLanguages || ["en"];

  return normalizeLanguage(
    supported.includes(detected)
      ? detected
      : brandConfig.defaultLanguage || "en"
  );
}

async function closeConversation(conversation, status, outcome) {
  conversation.status = status;
  conversation.outcome = outcome;
  conversation.resolvedAt = new Date();

  conversation.outcomeDetails = {
    ...(conversation.outcomeDetails || {}),
    pendingIntent: null,
    pendingDetails: {},
  };

  await conversation.save();
}

async function createReply(conversation, language, key) {
  return sendAgentReply(
    conversation,
    getReply(language, key),
    language
  );
}

async function escalateWriteback(conversation, language, outcome) {
  conversation.status = "escalated";
  conversation.outcome = outcome;
  conversation.resolvedAt = null;

  await conversation.save();

  const reply = await createReply(conversation, language, "escalated");

  return {
    conversation_id: conversation.conversationId,
    replies: [{ text: reply }],
    status: "escalated",
  };
}

/**
 * Starts a conversation for an AWB.
 *
 * Evaluation requests use the evaluator-supplied TMS API key
 * to fetch and synchronize the requested NDR before starting.
 */
export async function startNdrConversation(awb, apiKey) {
  const normalizedAwb = String(awb || "").trim();

  if (!normalizedAwb) {
    throw new Error("AWB is required");
  }

  let shipment;

  if (apiKey) {
    shipment = await syncNdrForAwb(normalizedAwb, apiKey);
  } else {
    shipment = await Shipment.findOne({
      awb: normalizedAwb,
    });
  }

  if (!shipment) {
    throw new Error("Shipment not found");
  }

  if (shipment.status === "opted_out") {
    throw new Error("This customer has opted out of messages");
  }

  if (["rto", "resolved"].includes(shipment.status)) {
    throw new Error(
      "This shipment is not eligible for a new NDR conversation"
    );
  }

  const existing = await Conversation.findOne({
    shipment: shipment._id,
    status: "active",
  });

  if (existing) {
    const latest = await Message.findOne({
      conversation: existing._id,
      sender: "agent",
    }).sort({ createdAt: -1 });

    return {
      conversation_id: existing.conversationId,
      messages: latest ? [{ text: latest.text }] : [],
    };
  }

  const brandConfig = await getBrandSettings(shipment.brand);
  const language = chooseLanguage("", shipment, brandConfig);

  const conversationId =
    `NDR-${shipment.awb}-${Date.now()}`;

  const conversation = await Conversation.create({
    conversationId,
    shipment: shipment._id,
    awb: shipment.awb,
    brand: shipment.brand,
    reasonCode: shipment.reasonCode,
    language,
    status: "active",
    outcomeDetails: {},
  });

  shipment.status = "contacted";
  shipment.lastContactedAt = new Date();

  await shipment.save();

  const greeting = getReasonGreeting(language, shipment.reasonCode);

  await saveMessage(
    conversation,
    "system",
    `NDR conversation started for reason ${shipment.reasonCode}`,
    language,
    "system"
  );

  await sendAgentReply(conversation, greeting, language);

  return {
    conversation_id: conversation.conversationId,
    messages: [{ text: greeting }],
  };
}

/**
 * Processes one customer message.
 *
 * Original customer text is stored in MongoDB but never
 * included in the OpenAI prompt or application logs.
 */
export async function processCustomerMessage(
  conversationId,
  text,
  apiKey
) {
  const customerText = String(text || "").trim();

  if (!customerText) {
    throw new Error("Message text is required");
  }

  const conversation = await Conversation.findOne({
    conversationId,
  });

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  const shipment = await Shipment.findById(conversation.shipment);

  if (!shipment) {
    throw new Error("Shipment not found");
  }

  if (
    conversation.status === "opted_out" ||
    shipment.status === "opted_out"
  ) {
    return {
      conversation_id: conversationId,
      replies: [],
      status: "opted_out",
    };
  }

  if (isTerminalConversation(conversation.status)) {
    if (
      conversation.status === "resolved" &&
      isConfirmationMessage(customerText)
    ) {
      const lang = conversation.language || "en";
      const ackMap = {
        en: "Thank you for confirming! Your delivery update is all set.",
        hi: "पुष्टि करने के लिए धन्यवाद! आपका डिलीवरी अपडेट पूरा हो गया है।",
        hinglish: "Confirm karne ke liye dhanyavaad! Aapka delivery update set ho gaya hai.",
        ta: "உறுதிப்படுத்தியதற்கு நன்றி! உங்கள் டெலிவரி புதுப்பிப்பு பதிவு செய்யப்பட்டுள்ளது.",
      };
      return {
        conversation_id: conversationId,
        replies: [{ text: ackMap[lang] || ackMap.en }],
        status: conversation.status,
      };
    }

    return {
      conversation_id: conversationId,
      replies: [],
      status: conversation.status,
    };
  }

  // Human takeover: save the customer message,
  // persist escalation, and never generate an AI reply.
  if (conversation.humanTakeover) {
    conversation.status = "escalated";
    conversation.resolvedAt = null;

    await saveMessage(
      conversation,
      "customer",
      customerText,
      conversation.language || "en"
    );

    return {
      conversation_id: conversationId,
      replies: [],
      status: "escalated",
    };
  }

  const brandConfig = await getBrandSettings(shipment.brand);
  const language = chooseLanguage(
    customerText,
    shipment,
    brandConfig
  );

  conversation.language = language;

  await saveMessage(
    conversation,
    "customer",
    customerText,
    language
  );

  // STOP has highest priority.
  if (isStopMessage(customerText)) {
    shipment.status = "opted_out";
    await shipment.save();

    try {
      await optOutShipment(shipment.awb, apiKey);
    } catch {
      // Local opt-out remains active even if TMS is unavailable.
    }

    await closeConversation(
      conversation,
      "opted_out",
      "opted_out"
    );

    const reply = await createReply(
      conversation,
      language,
      "stopped"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "opted_out",
    };
  }

  if (isAbusiveMessage(customerText)) {
    await closeConversation(
      conversation,
      "closed",
      "abusive_or_inappropriate"
    );

    const reply = await createReply(
      conversation,
      language,
      "abusive"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "closed",
    };
  }

  const pendingIntent =
    conversation.outcomeDetails?.pendingIntent || null;

  const pendingDetails =
    conversation.outcomeDetails?.pendingDetails || {};

  const extracted = extractOutcome(
    customerText,
    shipment.reasonCode,
    pendingIntent,
    shipment.address?.city || ""
  );

  const intent =
    pendingIntent ||
    extracted.intent ||
    classifyIntent(customerText);

  // Customer says they never ordered this shipment.
  if (intent === "never_ordered") {
    const clarificationText = getReply(
      language,
      "notOrdered"
    );

    const previousClarification = await Message.findOne({
      conversation: conversation._id,
      sender: "agent",
      text: clarificationText,
    });

    if (previousClarification) {
      try {
        await markShipmentRto(
          shipment.awb,
          "Customer confirmed they did not place this order",
          apiKey
        );
      } catch {
        return escalateWriteback(
          conversation,
          language,
          "rto_writeback_failed"
        );
      }

      await closeConversation(
        conversation,
        "resolved",
        "customer_denied_order"
      );

      const reply = await createReply(
        conversation,
        language,
        "escalated"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "resolved",
      };
    }

    const reply = await createReply(
      conversation,
      language,
      "notOrdered"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "active",
    };
  }

  // Customer refuses delivery.
  if (intent === "refusal") {
    try {
      await markShipmentRto(
        shipment.awb,
        "Customer refused delivery",
        apiKey
      );
    } catch {
      return escalateWriteback(
        conversation,
        language,
        "rto_writeback_failed"
      );
    }

    await closeConversation(
      conversation,
      "resolved",
      "customer_refused"
    );

    const reply = await createReply(
      conversation,
      language,
      "refusal"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "resolved",
    };
  }

  // Rescheduling.
  if (intent === "reschedule") {
    if (brandConfig.allowReschedule === false) {
      conversation.status = "escalated";
      await conversation.save();

      const reply = await createReply(
        conversation,
        language,
        "escalated"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "escalated",
      };
    }

    const mergedDetails = {
      ...pendingDetails,
      ...extracted.details,
    };

    const validDate = Boolean(
      mergedDetails.date &&
      isValidDeliveryDate(mergedDetails.date)
    );

    const validSlot = Boolean(
      mergedDetails.slot &&
      isValidDeliverySlot(mergedDetails.slot)
    );

    if (!validDate || !validSlot) {
      conversation.outcomeDetails = {
        ...(conversation.outcomeDetails || {}),
        pendingIntent: "reschedule",
        pendingDetails: mergedDetails,
      };

      await conversation.save();

      const reply = await createReply(
        conversation,
        language,
        "askDate"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "active",
      };
    }

    try {
      await rescheduleShipment(
        shipment.awb,
        {
          ...mergedDetails,
          note: "Customer requested a new delivery slot",
        },
        apiKey
      );
    } catch {
      return escalateWriteback(
        conversation,
        language,
        "reschedule_writeback_failed"
      );
    }

    await closeConversation(
      conversation,
      "resolved",
      "reattempt_scheduled"
    );

    const reply = await createReply(
      conversation,
      language,
      "scheduled"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "resolved",
    };
  }

  // Address correction.
  if (intent === "address") {
    if (brandConfig.allowAddressUpdate === false) {
      conversation.status = "escalated";
      await conversation.save();

      const reply = await createReply(
        conversation,
        language,
        "escalated"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "escalated",
      };
    }

    if (!extracted.complete) {
      conversation.outcomeDetails = {
        ...(conversation.outcomeDetails || {}),
        pendingIntent: "address",
        pendingDetails: {},
      };

      await conversation.save();

      const reply = await createReply(
        conversation,
        language,
        "askAddress"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "active",
      };
    }

    try {
      await correctShipmentAddress(
        shipment.awb,
        extracted.details,
        apiKey
      );
    } catch {
      const reply = await createReply(
        conversation,
        language,
        "invalidAddress"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "active",
      };
    }

    await closeConversation(
      conversation,
      "resolved",
      "address_updated"
    );

    const reply = await createReply(
      conversation,
      language,
      "addressUpdated"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "resolved",
    };
  }

  // COD to prepaid conversion.
  if (intent === "prepaid") {
    if (brandConfig.allowPrepaidSwitch === false) {
      conversation.status = "escalated";
      await conversation.save();

      const reply = await createReply(
        conversation,
        language,
        "escalated"
      );

      return {
        conversation_id: conversationId,
        replies: [{ text: reply }],
        status: "escalated",
      };
    }

    try {
      await switchShipmentToPrepaid(
        shipment.awb,
        apiKey
      );
    } catch {
      return escalateWriteback(
        conversation,
        language,
        "prepaid_writeback_failed"
      );
    }

    await closeConversation(
      conversation,
      "resolved",
      "prepaid_pending"
    );

    const reply = await createReply(
      conversation,
      language,
      "prepaid"
    );

    return {
      conversation_id: conversationId,
      replies: [{ text: reply }],
      status: "resolved",
    };
  }

  // Safe AI fallback: never send the original customer message.
  let reply = getReply(language, "generic");

  try {
    const systemPrompt = buildSystemPrompt({
      reasonCode: shipment.reasonCode,
      language,
      brandName: brandConfig.displayName || shipment.brand,
      brandConfig,
    });

    const aiResult = await generateAIResponse({
      systemPrompt,
      messages: [{
        role: "user",
        content:
          "The customer has not selected an available delivery action. " +
          "Politely ask whether they want to reschedule, update their " +
          "address, or switch to prepaid. Do not request personal details.",
      }],
      maxTokens: 120,
    });

    if (aiResult?.success && aiResult.reply) {
      reply = aiResult.reply;
    }
  } catch {
    // Use the safe localized fallback response.
  }

  await sendAgentReply(conversation, reply, language);

  return {
    conversation_id: conversationId,
    replies: [{ text: reply }],
    status: "active",
  };
}
