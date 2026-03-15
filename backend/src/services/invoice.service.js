const { Prisma } = require("@prisma/client");
const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");

const list = async ({ currentUser, pagination }) => {
  const where = {};
  if (currentUser.role === "delivery_worker") where.order = { workerId: currentUser.id };

  const [items, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.take,
      include: { order: { include: { client: true, worker: { select: { id: true, name: true, phone: true } } } } }
    }),
    prisma.invoice.count({ where })
  ]);

  return { items, total };
};

const getById = async ({ currentUser, id }) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { order: { include: { client: true, worker: { select: { id: true, name: true, phone: true } }, items: { include: { product: true } } } } }
  });
  if (!invoice) throw new ApiError(404, "Not found");
  if (currentUser.role === "delivery_worker" && invoice.order.workerId !== currentUser.id) throw new ApiError(403, "Forbidden");
  return invoice;
};

const create = async ({ currentUser, input }) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: input.orderId },
      include: { items: { include: { product: true } }, client: true }
    });
    if (!order) throw new ApiError(400, "Invalid order");
    if (currentUser.role === "delivery_worker" && order.workerId !== currentUser.id) throw new ApiError(403, "Forbidden");

    const existing = await tx.invoice.findUnique({ where: { orderId: input.orderId } });
    if (existing) throw new ApiError(409, "Invoice already exists");

    let total = new Prisma.Decimal(0);
    for (const item of order.items) {
      total = total.plus(item.product.salePrice.mul(item.quantity));
    }

    const invoice = await tx.invoice.create({
      data: {
        orderId: input.orderId,
        totalAmount: total,
        paymentStatus: input.paymentStatus ?? "unpaid"
      }
    });

    await tx.client.update({
      where: { id: order.clientId },
      data: { creditBalance: { increment: total } }
    });

    return invoice;
  });
};

module.exports = { list, getById, create };
