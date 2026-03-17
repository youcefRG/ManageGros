const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const supplierService = require("../services/supplier.service");

const createSchema = z.object({
  name: z.string().min(2),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  taxId: z.string().optional(),
  registryNumber: z.string().optional(),
  depositDate: z.string().datetime().optional().or(z.literal("")),
  balance: z.coerce.number().optional()
});

const updateSchema = createSchema.partial();

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const search = req.query.search ? String(req.query.search) : null;
  const { items, total } = await supplierService.list({ search, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const supplier = await supplierService.getById(req.params.id);
  return ok(res, { supplier }, "");
});

const create = asyncHandler(async (req, res) => {
  const data = createSchema.parse(req.body);
  if (data.depositDate === "") delete data.depositDate;
  if (data.email === "") delete data.email;
  const supplier = await supplierService.create(data);
  return ok(res, { supplier }, "Supplier created");
});

const update = asyncHandler(async (req, res) => {
  const data = updateSchema.parse(req.body);
  if (data.depositDate === "") delete data.depositDate;
  if (data.email === "") delete data.email;
  const supplier = await supplierService.update(req.params.id, data);
  return ok(res, { supplier }, "Supplier updated");
});

const remove = asyncHandler(async (req, res) => {
  await supplierService.remove(req.params.id);
  return ok(res, { deleted: true }, "Supplier deleted");
});

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};
