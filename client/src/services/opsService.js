
import api from "./api";

export const getOpsMetrics = async () => {
  const response = await api.get("/ops/metrics");
  return response.data;
};

export const getConversations = async () => {
  const response = await api.get("/ops/conversations");
  return response.data;
};

export const getConversationDetail = async (conversationId) => {
  const response = await api.get(
    `/ops/conversations/${encodeURIComponent(conversationId)}`
  );

  return response.data;
};

export const takeOverConversation = async (conversationId) => {
  const response = await api.post(
    `/ops/conversations/${encodeURIComponent(conversationId)}/takeover`
  );

  return response.data;
};

export const reopenConversation = async (conversationId) => {
  const response = await api.post(
    `/ops/conversations/${encodeURIComponent(conversationId)}/reopen`
  );

  return response.data;
};

export const sendHumanReply = async (conversationId, text) => {
  const response = await api.post(
    `/ops/conversations/${encodeURIComponent(conversationId)}/messages`,
    { text }
  );

  return response.data;
};

export const getBrandConfigs = async () => {
  const response = await api.get("/ops/brands");
  return response.data;
};

export const updateBrandConfig = async (brandName, payload) => {
  const response = await api.put(
    `/ops/brands/${encodeURIComponent(brandName)}`,
    payload
  );

  return response.data;
};
