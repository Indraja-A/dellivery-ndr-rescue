
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";

import conversationRoutes from "./routes/conversation.routes.js";
import evalRoutes from "./routes/eval.routes.js";
import healthRoutes from "./routes/health.routes.js";
import ndrRoutes from "./routes/ndr.routes.js";
import opsRoutes from "./routes/ops.routes.js";

import { evalAuthMiddleware } from "./middleware/evalAuth.middleware.js";

import {
  apiRateLimit,
  evalRateLimit,
} from "./middleware/rateLimit.middleware.js";

import {
  notFoundMiddleware,
  errorMiddleware,
} from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());

const allowedOrigins = String(env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "1mb" }));

// General API rate limiting
app.use("/api", apiRateLimit);

// Health
app.use("/api/health", healthRoutes);

// Customer conversations
app.use("/api/conversations", conversationRoutes);

// Evaluation endpoints
app.use(
  "/api/eval",
  evalRateLimit,
  evalAuthMiddleware,
  evalRoutes
);

// TMS NDR synchronization
app.use("/api/ndr", ndrRoutes);

// Operations dashboard
app.use("/api/ops", opsRoutes);

// Unknown routes
app.use(notFoundMiddleware);

// Central error handler
app.use(errorMiddleware);

export default app;
