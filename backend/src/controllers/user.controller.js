const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const userService = require("../services/user.service");

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    role: req.query.role ? String(req.query.role) : null,
    search: req.query.search ? String(req.query.search) : null
  };
  const { items, total } = await userService.listUsers({ currentUser: req.user, filters, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

module.exports = { list };

