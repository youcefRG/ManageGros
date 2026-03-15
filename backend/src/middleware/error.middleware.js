const { z } = require("zod");
const { Prisma } = require("@prisma/client");
const { ApiError } = require("../utils/api-error");
const { fail } = require("../utils/response");
const { logger } = require("../utils/logger");

const errorMiddleware = (err, req, res, _next) => {
  const requestId = req.headers["x-request-id"] || null;

  if (err && err.details) {
    logger.error("Error", { requestId, message: err.message, details: err.details });
  } else {
    logger.error("Error", { requestId, message: err?.message, name: err?.name });
  }

  if (err instanceof ApiError) {
    return fail(res, err.statusCode, err.message, err.details);
  }

  if (err instanceof z.ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    return fail(res, 400, "Validation error", details);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return fail(res, 409, "Conflict", { fields: err.meta?.target });
    if (err.code === "P2025") return fail(res, 404, "Not found");
    return fail(res, 400, "Database error");
  }

  if (err instanceof Prisma.PrismaClientInitializationError || err?.name === "PrismaClientInitializationError") {
    return fail(res, 503, "Database unavailable. Check DATABASE_URL and ensure PostgreSQL is running.");
  }

  return fail(res, 500, "Internal server error");
};

module.exports = { errorMiddleware };
