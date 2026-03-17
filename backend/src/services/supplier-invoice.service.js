const { ApiError } = require("../utils/api-error");
const supplierInvoiceRepo = require("../repositories/supplier-invoice.repository");

const normalizeMoney = (v) => Math.round(Number(v) * 100) / 100;

const computeStatus = (totalAmount, paidAmount) => {
  const total = normalizeMoney(totalAmount);
  const paid = normalizeMoney(paidAmount);
  if (paid <= 0) return "unpaid";
  if (paid >= total) return "paid";
  return "partial";
};

const list = async ({ supplierId, status, pagination }) => {
  return supplierInvoiceRepo.listInvoices({ supplierId, status, ...pagination });
};

const getById = async (id) => {
  const invoice = await supplierInvoiceRepo.getInvoiceById(id);
  if (!invoice) throw new ApiError(404, "Invoice not found");
  return invoice;
};

const create = async (data) => {
  const totalAmount = normalizeMoney(data.totalAmount);
  const paidAmount = normalizeMoney(data.paidAmount ?? 0);
  if (paidAmount > totalAmount) throw new ApiError(400, "Paid amount cannot exceed total amount");
  const status = computeStatus(totalAmount, paidAmount);

  return supplierInvoiceRepo.createInvoice({
    ...data,
    totalAmount,
    paidAmount,
    status,
    dueDate: data.dueDate ? new Date(data.dueDate) : undefined
  });
};

const update = async (id, data) => {
  const next = { ...data };
  if (next.totalAmount !== undefined) next.totalAmount = normalizeMoney(next.totalAmount);
  if (next.paidAmount !== undefined) next.paidAmount = normalizeMoney(next.paidAmount);
  if (next.dueDate !== undefined) next.dueDate = next.dueDate ? new Date(next.dueDate) : undefined;

  const current = await supplierInvoiceRepo.getInvoiceById(id);
  if (!current) throw new ApiError(404, "Invoice not found");

  const totalAmount = next.totalAmount ?? Number(current.totalAmount);
  const paidAmount = next.paidAmount ?? Number(current.paidAmount);
  if (paidAmount > totalAmount) throw new ApiError(400, "Paid amount cannot exceed total amount");
  next.status = computeStatus(totalAmount, paidAmount);

  return supplierInvoiceRepo.updateInvoice(id, next);
};

const pay = async (id, amount) => {
  const payAmount = normalizeMoney(amount);
  if (payAmount <= 0) throw new ApiError(400, "Amount must be greater than 0");
  return supplierInvoiceRepo.payInvoice(id, payAmount);
};

const remove = async (id) => {
  return supplierInvoiceRepo.deleteInvoice(id);
};

module.exports = {
  list,
  getById,
  create,
  update,
  pay,
  remove
};
