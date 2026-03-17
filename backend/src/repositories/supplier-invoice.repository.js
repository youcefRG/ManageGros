const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");

const listInvoices = async ({ supplierId, status, skip, take }) => {
  const where = {};
  if (supplierId) where.supplierId = supplierId;
  if (status) where.status = status;

  const [items, total] = await Promise.all([
    prisma.supplierInvoice.findMany({ 
      where, 
      orderBy: { createdAt: "desc" }, 
      skip, 
      take,
      include: { supplier: true }
    }),
    prisma.supplierInvoice.count({ where })
  ]);

  return { items, total };
};

const getInvoiceById = async (id) => {
  return prisma.supplierInvoice.findUnique({ 
    where: { id },
    include: { supplier: true }
  });
};

const createInvoice = async (data) => {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.supplierInvoice.create({ data });
    
    const outstanding = Math.round((Number(data.totalAmount) - Number(data.paidAmount || 0)) * 100) / 100;
    if (outstanding < 0) throw new ApiError(400, "Paid amount cannot exceed total amount");

    // Update supplier balance (increase outstanding debt)
    await tx.supplier.update({
      where: { id: data.supplierId },
      data: { balance: { increment: outstanding } }
    });

    return invoice;
  });
};

const updateInvoice = async (id, data) => {
  return prisma.$transaction(async (tx) => {
    const current = await tx.supplierInvoice.findUnique({ where: { id } });
    if (!current) throw new ApiError(404, "Invoice not found");

    const currentTotal = Number(current.totalAmount);
    const currentPaid = Number(current.paidAmount);
    const currentOutstanding = Math.round((currentTotal - currentPaid) * 100) / 100;

    const nextTotal = data.totalAmount !== undefined ? Number(data.totalAmount) : currentTotal;
    const nextPaid = data.paidAmount !== undefined ? Number(data.paidAmount) : currentPaid;
    const nextOutstanding = Math.round((nextTotal - nextPaid) * 100) / 100;
    if (nextOutstanding < 0) throw new ApiError(400, "Paid amount cannot exceed total amount");

    const nextSupplierId = data.supplierId !== undefined ? String(data.supplierId) : current.supplierId;

    const updated = await tx.supplierInvoice.update({ where: { id }, data });

    if (nextSupplierId !== current.supplierId) {
      await tx.supplier.update({
        where: { id: current.supplierId },
        data: { balance: { decrement: currentOutstanding } }
      });
      await tx.supplier.update({
        where: { id: nextSupplierId },
        data: { balance: { increment: nextOutstanding } }
      });
    } else if (nextOutstanding !== currentOutstanding) {
      const diff = Math.round((nextOutstanding - currentOutstanding) * 100) / 100;
      if (diff !== 0) {
        await tx.supplier.update({
          where: { id: current.supplierId },
          data: { balance: { increment: diff } }
        });
      }
    }

    return updated;
  });
};

const payInvoice = async (id, amount) => {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.supplierInvoice.findUnique({ where: { id } });
    if (!invoice) throw new ApiError(404, "Invoice not found");

    const remaining = Math.round((Number(invoice.totalAmount) - Number(invoice.paidAmount)) * 100) / 100;
    if (Number(amount) > remaining) throw new ApiError(400, "Payment amount exceeds remaining balance");

    const newPaidAmount = Number(invoice.paidAmount) + Number(amount);
    let newStatus = "partial";
    if (newPaidAmount >= Number(invoice.totalAmount)) {
      newStatus = "paid";
    }

    const updated = await tx.supplierInvoice.update({
      where: { id },
      data: {
        paidAmount: newPaidAmount,
        status: newStatus
      }
    });

    // Update supplier balance (decrease debt)
    await tx.supplier.update({
      where: { id: invoice.supplierId },
      data: { balance: { decrement: Number(amount) } }
    });

    return updated;
  });
};

const deleteInvoice = async (id) => {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.supplierInvoice.findUnique({ where: { id } });
    if (!invoice) throw new ApiError(404, "Invoice not found");

    // Revert supplier balance
    await tx.supplier.update({
      where: { id: invoice.supplierId },
      data: { balance: { decrement: Math.round((Number(invoice.totalAmount) - Number(invoice.paidAmount)) * 100) / 100 } }
    });

    return tx.supplierInvoice.delete({ where: { id } });
  });
};

module.exports = { 
  listInvoices, 
  getInvoiceById, 
  createInvoice, 
  updateInvoice, 
  payInvoice,
  deleteInvoice 
};
