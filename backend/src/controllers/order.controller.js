const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const orderService = require("../services/order.service");

const createSchema = z.object({
  clientId: z.string().min(1),
  workerId: z.string().min(1).optional(),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().positive() })).min(1)
});

const updateSchema = z.object({
  status: z.enum(["pending", "preparing", "prepared", "delivering", "completed"]).optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    status: req.query.status ? String(req.query.status) : null,
    clientId: req.query.clientId ? String(req.query.clientId) : null,
    workerId: req.query.workerId ? String(req.query.workerId) : null
  };
  const { items, total } = await orderService.list({ currentUser: req.user, filters, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const order = await orderService.getById({ currentUser: req.user, id: req.params.id });
  return ok(res, { order }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const order = await orderService.create({ currentUser: req.user, input });
  return ok(res, { order }, "Order created");
});

const update = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  const order = await orderService.update({ currentUser: req.user, id: req.params.id, input });
  return ok(res, { order }, "Order updated");
});

const remove = asyncHandler(async (req, res) => {
  await orderService.remove({ currentUser: req.user, id: req.params.id });
  return ok(res, { deleted: true }, "Order deleted");
});

module.exports = { list, getById, create, update, remove };
