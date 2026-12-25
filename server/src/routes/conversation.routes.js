
import { Router } from "express";

import {
  startConversationController,
  sendMessageController,
  getConversationController,
} from "../controllers/conversation.controller.js";

const router = Router();

router.post("/", startConversationController);
router.post("/:conversationId/messages", sendMessageController);
router.get("/:conversationId", getConversationController);

export default router;
