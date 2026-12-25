
import {
  startConversation,
  handleIncomingMessage,
} from "../services/conversation.service.js";

// Keep evaluator API keys in memory, never in MongoDB or logs.
const evaluationKeys = new Map();

const KEY_TTL_MS = 30 * 60 * 1000;

function saveEvaluationKey(conversationId, apiKey) {
  evaluationKeys.set(conversationId, {
    apiKey,
    expiresAt: Date.now() + KEY_TTL_MS,
  });
}

function getEvaluationKey(conversationId) {
  const entry = evaluationKeys.get(conversationId);

  if (!entry || entry.expiresAt < Date.now()) {
    evaluationKeys.delete(conversationId);
    return null;
  }

  return entry.apiKey;
}

export async function startEvaluationConversation(req, res, next) {
  try {
    const { awb, tms_api_key } = req.body || {};

    if (!awb || !tms_api_key) {
      return res.status(400).json({
        success: false,
        message: "awb and tms_api_key are required",
      });
    }

    const result = await startConversation(
      String(awb).trim(),
      String(tms_api_key).trim()
    );

    saveEvaluationKey(
      result.conversation_id,
      String(tms_api_key).trim()
    );

    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function sendEvaluationMessage(req, res, next) {
  try {
    const { conversation_id } = req.params;
    const { text } = req.body || {};

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        success: false,
        message: "text is required",
      });
    }

    const apiKey = getEvaluationKey(conversation_id);

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "Evaluation session expired. Start a new conversation.",
      });
    }

    const result = await handleIncomingMessage(
      conversation_id,
      String(text).trim(),
      apiKey
    );

    const rawMessages = result.messages || result.replies || [];

    return res.json({
      conversation_id: result.conversation_id || conversation_id,
      messages: rawMessages.map((msg) => ({
        text: typeof msg === "string" ? msg : msg.text,
      })),
      status: result.status,
    });
  } catch (error) {
    next(error);
  }
}
