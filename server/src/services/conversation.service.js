
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

import {
  startNdrConversation,
  processCustomerMessage,
} from "../agents/ndrAgent.js";

export async function startConversation(awb, apiKey) {
  return startNdrConversation(awb, apiKey);
}

export async function handleIncomingMessage(
  conversationId,
  text,
  apiKey
) {
  return processCustomerMessage(conversationId, text, apiKey);
}

export async function getConversationHistory(conversationId) {
  const conversation = await Conversation.findOne({ conversationId });

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  const messages = await Message.find({
    conversation: conversation._id,
  })
    .sort({ createdAt: 1 })
    .lean();

  return { conversation, messages };
}

export async function getActiveConversations(filters = {}) {
  return Conversation.find(filters)
    .sort({ lastMessageAt: -1 })
    .populate("shipment")
    .lean();
}
