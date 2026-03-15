const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");

const authMiddleware = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new ApiError(401, "Unauthorized"));
  }

  const token = header.slice("Bearer ".length).trim();
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return next(new ApiError(401, "Unauthorized"));
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, name: true, phone: true, createdAt: true }
  });

  if (!user) return next(new ApiError(401, "Unauthorized"));

  req.user = user;
  return next();
};

module.exports = { authMiddleware };
