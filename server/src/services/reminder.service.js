import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Shipment from "../models/Shipment.js";
import { getReply } from "../agents/conversationRules.js";

export async function sendReminder(conversationId) {
  const conversation = await Conversation.findOne({ conversationId });

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  if (conversation.status !== "active") {
    return {
      sent: false,
      reason: "Conversation is not active",
    };
  }

  if (conversation.reminderSent) {
    return {
      sent: false,
      reason: "Reminder already sent",
    };
  }

  const shipment = await Shipment.findById(conversation.shipment);

  if (!shipment || shipment.status === "opted_out") {
    return {
      sent: false,
      reason: "Customer is not eligible for reminders",
    };
  }

  const brandConfig = await import("../models/BrandConfig.js");
  const config = await brandConfig.default.findOne({
    brandName: conversation.brand,
    isActive: true,
  }).lean();

  if (config?.reminderEnabled === false) {
    return {
      sent: false,
      reason: "Reminders disabled for this brand",
    };
  }

  const language = conversation.language || "en";

  const reminderTexts = {
    en: "Just following up on your delivery. Would you still like help with a new delivery date, address update, or prepaid payment?",
    hi: "आपकी डिलीवरी के बारे में फिर से संपर्क कर रहे हैं। क्या आपको नई तारीख, पता अपडेट या प्रीपेड भुगतान में मदद चाहिए?",
    hinglish: "Delivery ke baare mein follow-up kar rahe hain. Kya aapko new date, address update ya prepaid payment mein help chahiye?",
    ta: "உங்கள் டெலிவரி குறித்து மீண்டும் தொடர்பு கொள்கிறோம். புதிய தேதி, முகவரி மாற்றம் அல்லது முன்பணம் செலுத்த உதவி வேண்டுமா?",
  };

  const text = reminderTexts[language] || reminderTexts.en;

  await Message.create({
    conversation: conversation._id,
    sender: "agent",
    text,
    language,
    messageType: "system",
    metadata: { reminder: true },
  });

  conversation.reminderSent = true;
  conversation.lastMessageAt = new Date();
  await conversation.save();

  return {
    sent: true,
    text,
    language,
    deliveryRequired: true,
  };
}