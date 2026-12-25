
import {
  startConversation,
  handleIncomingMessage,
  getConversationHistory,
} from "../services/conversation.service.js";

export async function startConversationController(req, res, next) {
  try {
    const { awb } = req.body || {};

    if (!awb) {
      return res.status(400).json({
        success: false,
        message: "AWB is required",
      });
    }

    const result = await startConversation(String(awb).trim());

    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function sendMessageController(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { text } = req.body || {};

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        success: false,
        message: "Message text is required",
      });
    }

    const result = await handleIncomingMessage(
      conversationId,
      String(text).trim()
    );

    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getConversationController(req, res, next) {
  try {
    const result = await getConversationHistory(
      req.params.conversationId
    );

    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}
