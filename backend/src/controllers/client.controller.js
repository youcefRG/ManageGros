const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const clientService = require("../services/client.service");

const createSchema = z.object({
  name: z.string().min(2),
  address: z.string().min(2),
  phone: z.string().min(6),
  creditBalance: z.coerce.number().optional()
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  address: z.string().min(2).optional(),
  phone: z.string().min(6).optional(),
  creditBalance: z.coerce.number().optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const search = req.query.search ? String(req.query.search) : null;
  const { items, total } = await clientService.list({ search, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const client = await clientService.create(input);
  return ok(res, { client }, "Client created");
});

const update = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  const client = await clientService.update(req.params.id, input);
  return ok(res, { client }, "Client updated");
});

const remove = asyncHandler(async (req, res) => {
  await clientService.remove(req.params.id);
  return ok(res, { deleted: true }, "Client deleted");
});

module.exports = { list, create, update, remove };
