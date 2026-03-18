const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const orderRepo = require("../repositories/order.repository");

const list = async ({ currentUser, filters, pagination }) => {
  const where = {};

  if (filters.status) where.status = filters.status;
  if (filters.clientId) where.clientId = filters.clientId;

  if (currentUser.role === "delivery_worker") {
    where.workerId = currentUser.id;
  } else if (filters.workerId) {
    where.workerId = filters.workerId;
  }

  return orderRepo.listOrders({ where, ...pagination });
};

const getById = async ({ currentUser, id }) => {
  const order = await orderRepo.getOrderById(id);
  if (!order) throw new ApiError(404, "Not found");
  if (currentUser.role === "delivery_worker" && order.workerId !== currentUser.id) throw new ApiError(403, "Forbidden");
  return order;
};

const create = async ({ currentUser, input }) => {
  return prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({ where: { id: input.clientId } });
    if (!client) throw new ApiError(400, "Invalid client");

    const workerId =
      currentUser.role === "delivery_worker"
        ? currentUser.id
        : input.workerId
          ? input.workerId
          : currentUser.id;

    const worker = await tx.user.findUnique({ where: { id: workerId } });
    if (!worker) throw new ApiError(400, "Invalid worker");

    if (currentUser.role !== "delivery_worker" && input.workerId && currentUser.role !== "admin") {
      throw new ApiError(403, "Forbidden");
    }

    const productIds = input.items.map((i) => i.productId);
    const uniqueProductIds = new Set(productIds);
    if (uniqueProductIds.size !== productIds.length) throw new ApiError(400, "Duplicate product in items");

    const products = await tx.product.findMany({ where: { id: { in: productIds } } });
    if (products.length !== productIds.length) throw new ApiError(400, "Invalid product");

    const order = await tx.order.create({
      data: {
        clientId: input.clientId,
        workerId,
        status: "pending",
        items: {
          create: input.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
        }
      },
      include: { items: true }
    });

    return order;
  });
};

const update = async ({ currentUser, id, input }) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ 
      where: { id },
      include: { items: true }
    });
    if (!order) throw new ApiError(404, "Not found");
    if (currentUser.role === "delivery_worker" && order.workerId !== currentUser.id) throw new ApiError(403, "Forbidden");

    // Reduce stock only once when moving pending -> preparing
    if (input.status === "preparing" && order.status === "pending") {
      for (const item of order.items) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stockQuantity: { gte: item.quantity } },
          data: { stockQuantity: { decrement: item.quantity } }
        });
        if (updated.count !== 1) throw new ApiError(400, `Insufficient stock for product ${item.productId}`);

        await tx.stockMovement.create({
          data: { productId: item.productId, quantity: item.quantity, movementType: "out" }
        });
      }
    }

    // Restore stock only when moving preparing -> pending
    if (input.status === "pending" && order.status === "preparing") {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } }
        });
        await tx.stockMovement.create({
          data: { productId: item.productId, quantity: item.quantity, movementType: "in" }
        });
      }
    }

    const updated = await tx.order.update({
      where: { id },
      data: { status: input.status ?? undefined }
    });

    return updated;
  });
};

const remove = async ({ currentUser, id }) => {
  if (currentUser.role !== "admin") throw new ApiError(403, "Forbidden");

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: { items: true }
    });
    if (!order) throw new ApiError(404, "Not found");

    if (order.status === "preparing") {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } }
        });
        await tx.stockMovement.create({
          data: { productId: item.productId, quantity: item.quantity, movementType: "in" }
        });
      }
    }

    if (order.status !== "pending" && order.status !== "preparing") {
      throw new ApiError(400, "Cannot delete order after preparation has finished");
    }

    await tx.order.delete({ where: { id } });
    return true;
  });
};

module.exports = { list, getById, create, update, remove };
