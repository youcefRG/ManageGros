const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const invoiceService = require("../services/invoice.service");

const createSchema = z.object({
  orderId: z.string().min(1),
  paymentStatus: z.enum(["paid", "unpaid", "partial"]).optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const { items, total } = await invoiceService.list({ currentUser: req.user, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.getById({ currentUser: req.user, id: req.params.id });
  return ok(res, { invoice }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const invoice = await invoiceService.create({ currentUser: req.user, input });
  return ok(res, { invoice }, "Invoice created");
});

module.exports = { list, getById, create };
