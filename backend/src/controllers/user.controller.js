const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const userService = require("../services/user.service");

const createSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  password: z.string().min(3),
  role: z.enum(["admin", "stock_manager", "delivery_worker"])
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  password: z.string().min(3).optional(),
  role: z.enum(["admin", "stock_manager", "delivery_worker"]).optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    role: req.query.role ? String(req.query.role) : null,
    search: req.query.search ? String(req.query.search) : null
  };
  const { items, total } = await userService.listUsers({ currentUser: req.user, filters, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const user = await userService.createUser({ currentUser: req.user, input });
  return ok(res, { user }, "User created");
});

const update = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  const user = await userService.updateUser({ currentUser: req.user, id: req.params.id, input });
  return ok(res, { user }, "User updated");
});

const remove = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser({ currentUser: req.user, id: req.params.id });
  return ok(res, { result }, "User deleted");
});

module.exports = { list, create, update, remove };

