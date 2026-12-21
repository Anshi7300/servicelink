// Runs when no route matches
export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

// One place that formats every error the same way
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode ? err.statusCode : ["CastError", "MulterError"].includes(err.name) ? 400 : res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};
