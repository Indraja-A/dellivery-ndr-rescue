
export function notFoundMiddleware(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error("API INTERNAL ERROR:", {
      method: req.method,
      path: req.path,
      errorName: err.name,
      errorMessage: err.message,
      stack: err.stack,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error"
        : err.message || "Request failed",
  });
}
