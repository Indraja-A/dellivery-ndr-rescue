
const requestCounts = new Map();

export function createRateLimiter({
  windowMs = 60 * 1000,
  maxRequests = 100,
} = {}) {
  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();

    let record = requestCounts.get(key);

    if (!record || now >= record.resetAt) {
      record = {
        count: 0,
        resetAt: now + windowMs,
      };
    }

    record.count += 1;
    requestCounts.set(key, record);

    res.setHeader(
      "RateLimit-Limit",
      String(maxRequests)
    );

    res.setHeader(
      "RateLimit-Remaining",
      String(Math.max(0, maxRequests - record.count))
    );

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
      });
    }

    next();
  };
}

export const apiRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 120,
});

export const evalRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 60,
});
