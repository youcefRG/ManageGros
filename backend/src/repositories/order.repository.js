const { prisma } = require("../config/database");

const listOrders = async ({ where, skip, take }) => {
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: { client: true, worker: { select: { id: true, name: true, phone: true, role: true } }, items: true, invoice: true }
    }),
    prisma.order.count({ where })
  ]);

  return { items, total };
};

const getOrderById = async (id) => {
  return prisma.order.findUnique({
    where: { id },
    include: {
      client: true,
      worker: { select: { id: true, name: true, phone: true, role: true } },
      items: { include: { product: true } },
      invoice: true
    }
  });
};

module.exports = { listOrders, getOrderById };
