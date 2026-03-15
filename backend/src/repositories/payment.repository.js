const { prisma } = require("../config/database");

const listPayments = async ({ where, skip, take }) => {
  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { paymentDate: "desc" },
      skip,
      take,
      include: { client: true, invoice: true, ledgerEntry: true }
    }),
    prisma.payment.count({ where })
  ]);
  return { items, total };
};

const getPaymentById = async (id) => {
  return prisma.payment.findUnique({
    where: { id },
    include: { client: true, invoice: true, ledgerEntry: true }
  });
};

module.exports = { listPayments, getPaymentById };
