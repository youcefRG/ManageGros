const { prisma } = require("../config/database");

const getDeliveryById = async (id) => {
  return prisma.delivery.findUnique({
    where: { id },
    include: { order: true, worker: { select: { id: true, name: true, phone: true, role: true } }, events: true, proof: true }
  });
};

const getDeliveryByOrderId = async (orderId) => {
  return prisma.delivery.findUnique({ where: { orderId } });
};

const listDeliveries = async ({ where, skip, take }) => {
  const [items, total] = await Promise.all([
    prisma.delivery.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        order: true,
        worker: { select: { id: true, name: true, phone: true, role: true } }
      }
    }),
    prisma.delivery.count({ where })
  ]);

  return { items, total };
};

const createDelivery = async (data) => {
  return prisma.delivery.create({ data });
};

const updateDelivery = async (id, data) => {
  return prisma.delivery.update({ where: { id }, data });
};

const createEvent = async (data) => {
  return prisma.deliveryEvent.create({ data });
};

const upsertProof = async ({ deliveryId, photoUrl, signatureUrl }) => {
  return prisma.deliveryProof.upsert({
    where: { deliveryId },
    update: { photoUrl: photoUrl ?? undefined, signatureUrl: signatureUrl ?? undefined },
    create: { deliveryId, photoUrl: photoUrl ?? null, signatureUrl: signatureUrl ?? null }
  });
};

module.exports = { getDeliveryById, getDeliveryByOrderId, listDeliveries, createDelivery, updateDelivery, createEvent, upsertProof };
