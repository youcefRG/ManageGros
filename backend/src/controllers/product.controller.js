const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const productService = require("../services/product.service");

const createSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(1),
  barcode: z.string().optional(),
  supplierId: z.string().optional(),
  purchasePrice: z.coerce.number().nonnegative(),
  salePrice: z.coerce.number().nonnegative(),
  stockQuantity: z.coerce.number().int().nonnegative()
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  category: z.string().min(1).optional(),
  barcode: z.string().optional(),
  supplierId: z.string().optional(),
  purchasePrice: z.coerce.number().nonnegative().optional(),
  salePrice: z.coerce.number().nonnegative().optional(),
  stockQuantity: z.coerce.number().int().nonnegative().optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const search = req.query.search ? String(req.query.search) : null;
  const category = req.query.category ? String(req.query.category) : null;
  const supplierId = req.query.supplierId ? String(req.query.supplierId) : null;
  const { items, total } = await productService.list({ search, category, supplierId, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const product = await productService.getById(req.params.id);
  return ok(res, { product }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const product = await productService.create(input);
  return ok(res, { product }, "Product created");
});

const update = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  const product = await productService.update(req.params.id, input);
  return ok(res, { product }, "Product updated");
});

const remove = asyncHandler(async (req, res) => {
  await productService.remove(req.params.id);
  return ok(res, { deleted: true }, "Product deleted");
});

module.exports = { list, getById, create, update, remove };
