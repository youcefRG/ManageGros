const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const supplierInvoiceService = require("../services/supplier-invoice.service");

const createSchema = z.object({
  supplierId: z.string().min(1),
  invoiceNumber: z.string().min(1),
  totalAmount: z.coerce.number().positive(),
  paidAmount: z.coerce.number().nonnegative().optional().default(0),
  dueDate: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.string().datetime().optional()
  )
});

const updateSchema = createSchema.partial();

const paySchema = z.object({
  amount: z.coerce.number().positive()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const supplierId = req.query.supplierId ? String(req.query.supplierId) : null;
  const status = req.query.status ? String(req.query.status) : null;
  const { items, total } = await supplierInvoiceService.list({ supplierId, status, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const invoice = await supplierInvoiceService.getById(req.params.id);
  return ok(res, { invoice }, "");
});

const create = asyncHandler(async (req, res) => {
  const data = createSchema.parse(req.body);
  const invoice = await supplierInvoiceService.create(data);
  return ok(res, { invoice }, "Invoice created");
});

const update = asyncHandler(async (req, res) => {
  const data = updateSchema.parse(req.body);
  const invoice = await supplierInvoiceService.update(req.params.id, data);
  return ok(res, { invoice }, "Invoice updated");
});

const pay = asyncHandler(async (req, res) => {
  const { amount } = paySchema.parse(req.body);
  const invoice = await supplierInvoiceService.pay(req.params.id, amount);
  return ok(res, { invoice }, "Payment registered");
});

const remove = asyncHandler(async (req, res) => {
  await supplierInvoiceService.remove(req.params.id);
  return ok(res, { deleted: true }, "Invoice deleted");
});

module.exports = {
  list,
  getById,
  create,
  update,
  pay,
  remove
};
