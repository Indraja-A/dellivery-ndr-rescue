
import { Router } from "express";

import {
  getOpsMetricsController,
  getOpsConversationsController,
  getOpsConversationDetailController,
  takeOverConversationController,
  reopenConversationController,
  sendHumanReplyController,
  getBrandConfigsController,
  upsertBrandConfigController,
} from "../controllers/ops.controller.js";

const router = Router();

router.get("/metrics", getOpsMetricsController);
router.get("/conversations", getOpsConversationsController);
router.get(
  "/conversations/:conversationId",
  getOpsConversationDetailController
);
router.post(
  "/conversations/:conversationId/takeover",
  takeOverConversationController
);
router.post(
  "/conversations/:conversationId/reopen",
  reopenConversationController
);
router.post(
  "/conversations/:conversationId/messages",
  sendHumanReplyController
);
router.get("/brands", getBrandConfigsController);
router.put("/brands/:brandName", upsertBrandConfigController);

export default router;
