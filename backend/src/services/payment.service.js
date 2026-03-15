const { Prisma } = require("@prisma/client");
const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const paymentRepo = require("../repositories/payment.repository");

const registerPayment = async ({ currentUser, input }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  return prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({ where: { id: input.clientId } });
    if (!client) throw new ApiError(400, "Invalid client");

    const invoice = await tx.invoice.findUnique({
      where: { id: input.invoiceId },
      include: { order: true }
    });
    if (!invoice) throw new ApiError(400, "Invalid invoice");
    if (invoice.order.clientId !== input.clientId) throw new ApiError(400, "Invoice does not belong to client");

    const amount = new Prisma.Decimal(input.amount);
    if (amount.lte(0)) throw new ApiError(400, "Amount must be positive");

    const payment = await tx.payment.create({
      data: {
        clientId: input.clientId,
        invoiceId: input.invoiceId,
        amount,
        paymentMethod: input.paymentMethod,
        paymentDate: input.paymentDate ?? new Date()
      }
    });

    await tx.ledgerEntry.create({
      data: {
        referenceType: "payment",
        referenceId: payment.id,
        amount,
        entryType: "income",
        paymentId: payment.id
      }
    });

    await tx.client.update({
      where: { id: input.clientId },
      data: { creditBalance: { decrement: amount } }
    });

    const totals = await tx.payment.aggregate({
      where: { invoiceId: input.invoiceId },
      _sum: { amount: true }
    });
    const paid = totals._sum.amount ?? new Prisma.Decimal(0);

    let paymentStatus = "unpaid";
    if (paid.gte(invoice.totalAmount)) paymentStatus = "paid";
    else if (paid.gt(0)) paymentStatus = "partial";

    await tx.invoice.update({ where: { id: input.invoiceId }, data: { paymentStatus } });

    return payment;
  });
};

const listPayments = async ({ currentUser, filters, pagination }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  const where = {};
  if (filters.clientId) where.clientId = filters.clientId;
  if (filters.invoiceId) where.invoiceId = filters.invoiceId;
  if (filters.paymentMethod) where.paymentMethod = filters.paymentMethod;
  if (filters.from || filters.to) {
    where.paymentDate = {};
    if (filters.from) where.paymentDate.gte = filters.from;
    if (filters.to) where.paymentDate.lte = filters.to;
  }

  return paymentRepo.listPayments({ where, ...pagination });
};

const getPaymentById = async ({ currentUser, id }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");
  const payment = await paymentRepo.getPaymentById(id);
  if (!payment) throw new ApiError(404, "Not found");
  return payment;
};

module.exports = { registerPayment, listPayments, getPaymentById };
