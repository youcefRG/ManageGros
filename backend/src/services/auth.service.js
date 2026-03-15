let bcrypt;
try {
  bcrypt = require("bcrypt");
} catch {
  bcrypt = require("bcryptjs");
}
const jwt = require("jsonwebtoken");
const { prisma } = require("../config/database");
const { env } = require("../config/env");
const { ApiError } = require("../utils/api-error");

const registerUser = async ({ currentUser, input }) => {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    if (!currentUser) throw new ApiError(401, "Unauthorized");
    if (currentUser.role !== "admin") throw new ApiError(403, "Forbidden");
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      phone: input.phone,
      password: passwordHash,
      role: input.role
    },
    select: { id: true, name: true, phone: true, role: true, createdAt: true }
  });

  return user;
};

const loginUser = async ({ phone, password }) => {
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) throw new ApiError(401, "Invalid credentials");

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new ApiError(401, "Invalid credentials");

  const token = jwt.sign(
    { role: user.role },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: env.JWT_EXPIRES_IN }
  );

  const safeUser = { id: user.id, name: user.name, phone: user.phone, role: user.role, createdAt: user.createdAt };
  return { token, user: safeUser };
};

module.exports = { registerUser, loginUser };
