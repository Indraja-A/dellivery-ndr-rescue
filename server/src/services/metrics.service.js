import Shipment from "../models/Shipment.js";
import Conversation from "../models/Conversation.js";

export async function getDashboardMetrics(filters = {}) {
  const shipmentMatch = {};

  if (filters.brand) shipmentMatch.brand = filters.brand;

  const [
    totalShipments,
    contacted,
    resolved,
    rescued,
    escalated,
    optedOut,
    rto,
    conversations,
  ] = await Promise.all([
    Shipment.countDocuments(shipmentMatch),

    Shipment.countDocuments({
      ...shipmentMatch,
      status: { $in: ["contacted", "resolved", "escalated", "rto", "opted_out"] },
    }),

    Shipment.countDocuments({
      ...shipmentMatch,
      status: "resolved",
    }),

    Shipment.countDocuments({
      ...shipmentMatch,
      outcome: {
        $in: ["reattempt_scheduled", "address_updated", "prepaid_pending"],
      },
    }),

    Shipment.countDocuments({
      ...shipmentMatch,
      status: "escalated",
    }),

    Shipment.countDocuments({
      ...shipmentMatch,
      status: "opted_out",
    }),

    Shipment.countDocuments({
      ...shipmentMatch,
      status: "rto",
    }),

    Conversation.find(
      filters.brand ? { brand: filters.brand } : {}
    ).select("startedAt resolvedAt status").lean(),
  ]);

  const resolvedConversations = conversations.filter(
    (item) => item.resolvedAt
  );

  const resolutionTimes = resolvedConversations.map(
    (item) =>
      (new Date(item.resolvedAt) - new Date(item.startedAt)) / 60000
  );

  const averageResolutionMinutes = resolutionTimes.length
    ? Math.round(
        resolutionTimes.reduce((sum, value) => sum + value, 0) /
          resolutionTimes.length
      )
    : 0;

  return {
    totalShipments,
    contacted,
    resolved,
    rescued,
    rescueRate: totalShipments
      ? Number(((rescued / totalShipments) * 100).toFixed(2))
      : 0,
    escalated,
    optedOut,
    rto,
    totalConversations: conversations.length,
    averageResolutionMinutes,
  };
}