const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const deliveryRepo = require("../repositories/delivery.repository");

const assertDeliveryAccess = (currentUser, delivery) => {
  if (currentUser.role === "delivery_worker" && delivery.workerId !== currentUser.id) {
    throw new ApiError(403, "Forbidden");
  }
};

const list = async ({ currentUser, filters, pagination }) => {
  const where = {};
  if (filters.status) where.deliveryStatus = filters.status;
  if (filters.orderId) where.orderId = filters.orderId;
  if (currentUser.role === "delivery_worker") where.workerId = currentUser.id;
  else if (filters.workerId) where.workerId = filters.workerId;

  return deliveryRepo.listDeliveries({ where, ...pagination });
};

const getById = async ({ currentUser, id }) => {
  const delivery = await deliveryRepo.getDeliveryById(id);
  if (!delivery) throw new ApiError(404, "Not found");
  assertDeliveryAccess(currentUser, delivery);
  return delivery;
};

const assign = async ({ currentUser, orderId, workerId, vehicle }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new ApiError(400, "Invalid order");

    const existing = await tx.delivery.findUnique({ where: { orderId } });
    if (existing) throw new ApiError(409, "Delivery already assigned");

    const worker = await tx.user.findUnique({ where: { id: workerId } });
    if (!worker) throw new ApiError(400, "Invalid worker");
    if (worker.role !== "delivery_worker") throw new ApiError(400, "Worker must be delivery_worker");

    const delivery = await tx.delivery.create({
      data: {
        orderId,
        workerId,
        vehicle: vehicle ?? null,
        deliveryStatus: "assigned"
      }
    });

    await tx.deliveryEvent.create({
      data: { deliveryId: delivery.id, eventType: "assigned", note: "Delivery assigned" }
    });

    await tx.order.update({ where: { id: orderId }, data: { status: "delivering" } });

    return delivery;
  });
};

const start = async ({ currentUser, deliveryId }) => {
  return prisma.$transaction(async (tx) => {
    const delivery = await tx.delivery.findUnique({ where: { id: deliveryId } });
    if (!delivery) throw new ApiError(404, "Not found");
    assertDeliveryAccess(currentUser, delivery);

    const updated = await tx.delivery.update({
      where: { id: deliveryId },
      data: {
        deliveryStatus: "on_the_way",
        startedAt: delivery.startedAt ?? new Date()
      }
    });

    await tx.deliveryEvent.create({
      data: { deliveryId, eventType: "route_started", note: "Route started" }
    });

    return updated;
  });
};

const complete = async ({ currentUser, deliveryId }) => {
  return prisma.$transaction(async (tx) => {
    const delivery = await tx.delivery.findUnique({ where: { id: deliveryId } });
    if (!delivery) throw new ApiError(404, "Not found");
    assertDeliveryAccess(currentUser, delivery);

    const updated = await tx.delivery.update({
      where: { id: deliveryId },
      data: { deliveryStatus: "delivered", completedAt: new Date() }
    });

    await tx.deliveryEvent.create({
      data: { deliveryId, eventType: "delivery_confirmed", note: "Delivery completed" }
    });

    await tx.order.update({ where: { id: delivery.orderId }, data: { status: "completed" } });

    return updated;
  });
};

const logEvent = async ({ currentUser, input }) => {
  const delivery = await deliveryRepo.getDeliveryById(input.deliveryId);
  if (!delivery) throw new ApiError(404, "Not found");
  assertDeliveryAccess(currentUser, delivery);

  return deliveryRepo.createEvent({
    deliveryId: input.deliveryId,
    eventType: input.eventType,
    note: input.note ?? null,
    latitude: typeof input.latitude === "number" ? input.latitude : null,
    longitude: typeof input.longitude === "number" ? input.longitude : null
  });
};

const proof = async ({ currentUser, input }) => {
  const delivery = await deliveryRepo.getDeliveryById(input.deliveryId);
  if (!delivery) throw new ApiError(404, "Not found");
  assertDeliveryAccess(currentUser, delivery);

  if (!input.photoUrl && !input.signatureUrl) throw new ApiError(400, "At least one proof field is required");

  return deliveryRepo.upsertProof({
    deliveryId: input.deliveryId,
    photoUrl: input.photoUrl ?? null,
    signatureUrl: input.signatureUrl ?? null
  });
};

module.exports = { list, getById, assign, start, complete, logEvent, proof };
