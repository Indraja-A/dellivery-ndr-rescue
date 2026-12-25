
import { Router } from "express";

import {
  startEvaluationConversation,
  sendEvaluationMessage,
} from "../controllers/eval.controller.js";

const router = Router();

router.post("/conversations", startEvaluationConversation);
router.post(
  "/conversations/:conversation_id/messages",
  sendEvaluationMessage
);

export default router;
