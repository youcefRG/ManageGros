const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");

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

module.exports = { listUsers };

