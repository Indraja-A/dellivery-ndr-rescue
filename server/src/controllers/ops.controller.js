
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import BrandConfig from "../models/BrandConfig.js";

import {
  getConversationHistory,
  getActiveConversations,
} from "../services/conversation.service.js";

import {
  getDashboardMetrics,
} from "../services/metrics.service.js";

import {
  maskSensitiveData,
  maskSensitiveText,
} from "../utils/piiMask.js";

// Mask sensitive fields and phone/pincode patterns in message text.
function sanitizeOpsPayload(data) {
  const masked = maskSensitiveData(data);

  function sanitizeText(value) {
    if (Array.isArray(value)) {
      return value.map(sanitizeText);
    }

    if (value && typeof value === "object") {
      const result = {};

      for (const [key, item] of Object.entries(value)) {
        result[key] =
          key.toLowerCase() === "text" && typeof item === "string"
            ? maskSensitiveText(item)
            : sanitizeText(item);
      }

      return result;
    }

    return value;
  }

  return sanitizeText(masked);
}

export async function getOpsMetricsController(req, res, next) {
  try {
    const metrics = await getDashboardMetrics({
      brand: req.query.brand || undefined,
    });

    return res.json({
      success: true,
      metrics,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOpsConversationsController(req, res, next) {
  try {
    const filters = {};

    if (req.query.brand) {
      filters.brand = req.query.brand;
    }

    const allowedStatuses = [
      "active",
      "resolved",
      "escalated",
      "closed",
      "opted_out",
    ];

    if (
      req.query.status &&
      allowedStatuses.includes(req.query.status)
    ) {
      filters.status = req.query.status;
    }

    const conversations = await getActiveConversations(filters);

    return res.json({
      success: true,
      count: conversations.length,
      conversations: sanitizeOpsPayload(conversations),
    });
  } catch (error) {
    next(error);
  }
}

export async function getOpsConversationDetailController(req, res, next) {
  try {
    const result = await getConversationHistory(
      req.params.conversationId
    );

    return res.json({
      success: true,
      ...sanitizeOpsPayload(result),
    });
  } catch (error) {
    next(error);
  }
}

export async function takeOverConversationController(req, res, next) {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findOneAndUpdate(
      {
        conversationId,
        status: { $ne: "opted_out" },
      },
      {
        $set: {
          humanTakeover: true,
          status: "escalated",
          resolvedAt: null,
        },
      },
      {
        new: true,
      }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or customer has opted out",
      });
    }

    await Message.create({
      conversation: conversation._id,
      sender: "system",
      text: "Human agent took over this conversation.",
      language: conversation.language || "en",
      messageType: "system",
    });

    return res.json({
      success: true,
      message: "Human takeover enabled",
      conversation: sanitizeOpsPayload(conversation.toObject()),
    });
  } catch (error) {
    next(error);
  }
}

export async function reopenConversationController(req, res, next) {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findOneAndUpdate(
      {
        conversationId,
        status: { $ne: "opted_out" },
      },
      {
        $set: {
          status: "active",
          humanTakeover: false,
          resolvedAt: null,
        },
      },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or customer has opted out",
      });
    }

    await Message.create({
      conversation: conversation._id,
      sender: "system",
      text: "Conversation reopened by operations team.",
      language: conversation.language || "en",
      messageType: "system",
    });

    return res.json({
      success: true,
      message: "Conversation reopened",
      conversation: sanitizeOpsPayload(conversation.toObject()),
    });
  } catch (error) {
    next(error);
  }
}

export async function sendHumanReplyController(req, res, next) {
  try {
    const { conversationId } = req.params;
    const text = String(req.body?.text || "").trim();

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Reply text is required",
      });
    }

    const conversation = await Conversation.findOne({ conversationId });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (conversation.status === "opted_out") {
      return res.status(400).json({
        success: false,
        message: "Cannot message an opted-out customer",
      });
    }

    conversation.humanTakeover = true;
    conversation.status = "escalated";
    conversation.lastMessageAt = new Date();
    await conversation.save();

    const message = await Message.create({
      conversation: conversation._id,
      sender: "agent",
      text,
      language: conversation.language || "en",
      messageType: "human",
    });

    return res.status(201).json({
      success: true,
      message: sanitizeOpsPayload(message.toObject()),
      conversation: sanitizeOpsPayload(conversation.toObject()),
    });
  } catch (error) {
    next(error);
  }
}

export async function getBrandConfigsController(req, res, next) {
  try {
    const brands = await BrandConfig.find({ isActive: true })
      .sort({ brandName: 1 })
      .lean();

    return res.json({
      success: true,
      brands,
    });
  } catch (error) {
    next(error);
  }
}

export async function upsertBrandConfigController(req, res, next) {
  try {
    const brandName = String(req.params.brandName || "").trim();
    if (!brandName) {
      return res.status(400).json({
        success: false,
        message: "Brand name is required",
      });
    }

    const {
      displayName,
      tone,
      defaultLanguage,
      supportedLanguages,
      allowReschedule,
      allowAddressUpdate,
      allowPrepaidSwitch,
      reminderEnabled,
    } = req.body || {};

    const update = {
      brandName,
      displayName: displayName || brandName,
      ...(tone && ["friendly", "professional", "casual"].includes(tone) ? { tone } : {}),
      ...(defaultLanguage ? { defaultLanguage } : {}),
      ...(Array.isArray(supportedLanguages) ? { supportedLanguages } : {}),
      ...(typeof allowReschedule === "boolean" ? { allowReschedule } : {}),
      ...(typeof allowAddressUpdate === "boolean" ? { allowAddressUpdate } : {}),
      ...(typeof allowPrepaidSwitch === "boolean" ? { allowPrepaidSwitch } : {}),
      ...(typeof reminderEnabled === "boolean" ? { reminderEnabled } : {}),
      isActive: true,
    };

    const brand = await BrandConfig.findOneAndUpdate(
      { brandName },
      { $set: update },
      { new: true, upsert: true }
    ).lean();

    return res.json({
      success: true,
      brand,
    });
  } catch (error) {
    next(error);
  }
}
