
export function getConversationId(conversation) {
  return (
    conversation?.conversationId ||
    conversation?.id ||
    conversation?._id ||
    ""
  );
}

export function normalizeConversationList(response) {
  const data =
    response?.conversations ||
    response?.data?.conversations ||
    response?.data ||
    response;

  return Array.isArray(data) ? data : [];
}

export function normalizeConversationDetail(response) {
  return (
    response?.conversation ||
    response?.data?.conversation ||
    response?.data ||
    response ||
    null
  );
}

export function getConversationStatus(conversation) {
  return String(conversation?.status || "unknown").toLowerCase();
}

export function isConversationEscalated(conversation) {
  return getConversationStatus(conversation) === "escalated";
}

export function isHumanTakeoverActive(conversation) {
  return Boolean(conversation?.humanTakeover);
}
