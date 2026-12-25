
import { env } from "../config/env.js";

export function evalAuthMiddleware(req, res, next) {
  if (env.ENABLE_EVAL_ENDPOINTS !== true) {
    return res.status(404).json({
      success: false,
      message: "Evaluation endpoints are disabled",
    });
  }

  next();
}
