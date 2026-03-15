const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const authService = require("./auth.service");
let bcrypt;
try {
  bcrypt = require("bcrypt");
} catch {
  bcrypt = require("bcryptjs");
}
const { env } = require("../config/env");

const listUsers = async ({ currentUser, filters, pagination }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  const where = {};
  if (filters.role) where.role = filters.role;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search, mode: "insensitive" } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.take,
      select: { id: true, name: true, phone: true, role: true, createdAt: true }
    }),
    prisma.user.count({ where })
  ]);

  return { items, total };
};

const createUser = async ({ currentUser, input }) => {
  if (currentUser.role !== "admin") throw new ApiError(403, "Forbidden");
  return authService.registerUser({ currentUser, input });
};

const updateUser = async ({ currentUser, id, input }) => {
  if (currentUser.role !== "admin") throw new ApiError(403, "Forbidden");
  if (currentUser.id === id && input.role && input.role !== currentUser.role) throw new ApiError(400, "Cannot change own role");

  const data = {
    name: input.name ?? undefined,
    phone: input.phone ?? undefined,
    role: input.role ?? undefined
  };

  if (input.password) {
    data.password = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, phone: true, role: true, createdAt: true }
  });

  return user;
};

const deleteUser = async ({ currentUser, id }) => {
  if (currentUser.role !== "admin") throw new ApiError(403, "Forbidden");
  if (currentUser.id === id) throw new ApiError(400, "Cannot delete own user");

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, _count: { select: { workerOrders: true, deliveries: true } } }
  });
  if (!user) throw new ApiError(404, "Not found");
  if (user._count.workerOrders > 0 || user._count.deliveries > 0) {
    throw new ApiError(409, "User has related records and cannot be deleted");
  }

  await prisma.user.delete({ where: { id } });
  return { id };
};

module.exports = { listUsers, createUser, updateUser, deleteUser };

